export type TextParams = Readonly<Record<string, string | number>>;

/** A text, or how it is put together from what the reference brings along. */
export type Text = string | ((params: TextParams) => string);

export type Texts = Readonly<Record<string, Text>>;

/** The user's words and names of fields, inside a sentence. */
export const quoted = (text: string | number | undefined): string => `“${String(text ?? '')}”`;
