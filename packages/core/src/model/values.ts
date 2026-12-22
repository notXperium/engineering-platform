// The tool for describing and checking values from outside: inputs of commands
// (02-befehle.md, section 2) and messages. The core hands it on, because modules
// and "protocol" import nothing but the core (04-code-aufbau.md, section 3).
// It is Zod; the types of a description come with it: z.ZodType, z.infer.
export * as z from 'zod';
