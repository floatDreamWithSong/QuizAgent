import { tool } from "ai";
import z from "zod";

const weatherTool = (auto: boolean = true) => {
  const inputSchema = z.object({
    location: z.string().describe('The location to get the weather for'),
  })
  const outputSchema = z.object({
    location: z.string().describe('The location to get the weather for'),
    temperature: z.number().describe('The temperature in fahrenheit'),
  })
  const t = tool({
    description: 'Get the weather in a location (fahrenheit)',
    inputSchema,
    outputSchema,
  })
  if (auto)
    t.execute = async ({ location }) => {
      const temperature = Math.round(Math.random() * (90 - 32) + 32);
      return {
        location,
        temperature,
      };
    }
  return t
}

const convertFahrenheitToCelsiusTool = (auto: boolean = true) => {
  const t = tool({
    description: 'Convert a temperature in fahrenheit to celsius',
    inputSchema: z.object({
      temperature: z
        .number()
        .describe('The temperature in fahrenheit to convert'),
    }),
    outputSchema: z.object({
      celsius: z.number().describe('The temperature in celsius'),
    }),
  })
  if (auto)
    t.execute = async ({ temperature }) => {
      const celsius = Math.round((temperature - 32) * (5 / 9));
      return {
        celsius,
      };
    }
  return t
}

export const weather = weatherTool()
export const convertFahrenheitToCelsius = convertFahrenheitToCelsiusTool()
export const weatherWithConfirmation = weatherTool(false)
export const convertFahrenheitToCelsiusWithConfirmation = convertFahrenheitToCelsiusTool(false)