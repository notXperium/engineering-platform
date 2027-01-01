// Pruefregeln, zur Laufzeit aus dem Schema erzeugt (Zod).

import { z } from 'zod';
import {
  FORMAT_VERSION,
  metricById,
  type PropDef,
  type RelationDef,
  type TypeDef,
} from './schema.ts';

export const ULID = /^[0-7][0-9A-HJKMNP-TV-Z]{25}$/;
const DATE = /^\d{4}-\d{2}-\d{2}$/;
const DATETIME = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}Z$/;

const id = z.string().regex(ULID, 'keine gueltige ULID');

const isNfc = (s: string): boolean => s === s.normalize('NFC');

const singleLine = (max: number) =>
  z
    .string()
    .min(1)
    .max(max)
    .refine((s) => !/[\n\r]/.test(s), 'darf keinen Zeilenumbruch enthalten')
    .refine((s) => s === s.trim(), 'darf keinen Leerraum am Rand haben')
    .refine(isNfc, 'muss in Unicode-Normalform NFC stehen');

const text = z
  .string()
  .min(1)
  .refine((s) => !s.includes('\r'), 'Zeilenenden muessen LF sein')
  .refine(isNfc, 'muss in Unicode-Normalform NFC stehen');

// basis: 'own' (Eigenanteil) ist die Vorgabe und wird weggelassen; gespeichert wird nur 'total' (Gesamtwert).
const quantity = z.strictObject({ basis: z.literal('total').optional(), unit: z.string().min(1), value: z.number() });

export interface Context {
  phases: ReadonlySet<string>;
  currency: string; // project.json "currency", or DEFAULT_CURRENCY
}

function zodForProp(def: PropDef, ctx: Context): z.ZodType {
  switch (def.type) {
    case 'string':
      return singleLine(def.max ?? 500);
    case 'text':
      return text;
    case 'integer': {
      let schema = z.number().int();
      if (def.min !== undefined) schema = schema.min(def.min);
      return schema;
    }
    case 'number':
      return z.number();
    case 'boolean':
      return z.literal(true); // false ist die Vorgabe und wird weggelassen
    case 'date':
      return z.string().regex(DATE);
    case 'datetime':
      return z.string().regex(DATETIME);
    case 'enum':
      return z.enum(def.values as [string, ...string[]]);
    case 'ref':
      return id;
    case 'phase':
      return z.string().refine((s) => ctx.phases.has(s), 'Phase steht nicht in project.json');
    case 'quantity':
      return quantity;
    case 'list':
      return z.array(zodForProp(def.of, ctx)).min(1);
    case 'map': {
      const value = zodForProp(def.of, ctx);
      if (def.keys === 'id') return z.record(id, value);
      if (def.keys === 'metric') {
        return z.record(z.string(), value).superRefine((record, issue) => {
          for (const [key, entry] of Object.entries(record)) {
            const metric = metricById.get(key);
            if (!metric) {
              issue.addIssue({ code: 'custom', message: `unbekannte Kenngroesse "${key}"` });
              continue;
            }
            const unit = (entry as { unit?: string }).unit;
            // Cost has exactly one unit: the currency of the project.
            const fits = key === 'cost' ? unit === ctx.currency : unit !== undefined && Object.hasOwn(metric.units, unit);
            if (unit !== undefined && !fits) {
              issue.addIssue({ code: 'custom', message: `Einheit "${unit}" passt nicht zur Kenngroesse "${key}"` });
            }
          }
        });
      }
      return z.record(z.string(), value);
    }
    case 'object':
      return z.strictObject(shapeOf(def.fields, ctx));
  }
}

function shapeOf(defs: Record<string, PropDef>, ctx: Context): Record<string, z.ZodType> {
  const shape: Record<string, z.ZodType> = {};
  for (const [key, def] of Object.entries(defs)) {
    const schema = zodForProp(def, ctx);
    shape[key] = def.required ? schema : schema.optional();
  }
  return shape;
}

const origin = z.looseObject({ kind: z.enum(['ai', 'import']) });

export function objectSchema(type: TypeDef, ctx: Context): z.ZodType {
  const hasRequiredProps = Object.values(type.props).some((p) => p.required);
  const props = z.looseObject(shapeOf(type.props, ctx));
  return z.looseObject({
    id,
    type: z.literal(type.id),
    key: type.keyPrefix
      ? z.string().regex(new RegExp(`^${type.keyPrefix}-\\d{3,}$`), 'Kuerzel hat nicht die Form PRAEFIX-Nummer')
      : z.never({ error: 'dieser Typ hat kein Kuerzel' }).optional(),
    title: singleLine(200),
    status: type.statuses
      ? z.enum(type.statuses as [string, ...string[]])
      : z.never({ error: 'dieser Typ hat keine Statusliste' }).optional(),
    variants: z.array(id).min(1).optional(),
    origin: origin.optional(),
    props: hasRequiredProps ? props : props.optional(),
    description: text.optional(),
  });
}

export function linkSchema(relation: RelationDef, ctx: Context): z.ZodType {
  const hasRequiredProps = Object.values(relation.props).some((p) => p.required);
  const props = z.looseObject(shapeOf(relation.props, ctx));
  return z.looseObject({
    id,
    type: z.literal(relation.id),
    source: id,
    target: id,
    variants: z.array(id).min(1).optional(),
    origin: origin.optional(),
    props: hasRequiredProps ? props : props.optional(),
    review: z.looseObject({}).optional(),
  });
}

export const projectSchema = z.looseObject({
  formatVersion: z.literal(FORMAT_VERSION),
  id,
  title: singleLine(200),
  description: text.optional(),
  root: id,
  phase: z.string().optional(),
  phases: z.array(z.strictObject({ id: z.string().regex(/^[a-z0-9]+(-[a-z0-9]+)*$/), title: singleLine(80) })).min(1),
  // ISO 4217 code, three capital letters. Missing means DEFAULT_CURRENCY (EUR).
  currency: z.string().regex(/^[A-Z]{3}$/, 'Waehrung muss ein Kuerzel aus drei Grossbuchstaben sein (ISO 4217)').optional(),
  modules: z
    .strictObject({ enabled: z.array(z.string()).min(1).optional(), hidden: z.array(z.string()).min(1).optional() })
    .optional(),
  counters: z.record(z.string().regex(/^[A-Z]+$/), z.number().int().min(1)).optional(),
});

export function knownKeys(defs: Record<string, PropDef>): Set<string> {
  return new Set(Object.keys(defs));
}
