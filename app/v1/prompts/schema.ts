import { z } from "zod";

export const buildSchemaPrompt = (schema: z.ZodType) => {
  return `
  output format description:
  here are the type definite using json schema to describe the output, but you should return the knowledge in json format, not json schema
  ${JSON.stringify(z.toJSONSchema(schema), null, 2)}  
  `
}