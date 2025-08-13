// src/ai/flows/dynamic-pricing-ai.ts
'use server';

/**
 * @fileOverview An AI agent for suggesting dynamic room pricing based on historical data,
 * current occupancy rates, and local events.
 *
 * - suggestOptimalPrice - A function that suggests the optimal room price.
 * - DynamicPricingInput - The input type for the suggestOptimalPrice function.
 * - DynamicPricingOutput - The return type for the suggestOptimalPrice function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const DynamicPricingInputSchema = z.object({
  currentDate: z.string().describe('The current date in ISO format (YYYY-MM-DD).'),
  roomType: z.string().describe('The type of room (e.g., single, double, suite).'),
  currentPrice: z.number().describe('The current price of the room.'),
  occupancyRate: z.number().describe('The current occupancy rate of the hotel (0-1).'),
  historicalData: z.string().describe('Historical pricing and occupancy data for the same date range in previous years.'),
  localEvents: z.string().optional().describe('Information about any local events that might affect demand.'),
});
export type DynamicPricingInput = z.infer<typeof DynamicPricingInputSchema>;

const DynamicPricingOutputSchema = z.object({
  suggestedPrice: z.number().describe('The AI-suggested optimal price for the room.'),
  reasoning: z.string().describe('The reasoning behind the suggested price.'),
});
export type DynamicPricingOutput = z.infer<typeof DynamicPricingOutputSchema>;

export async function suggestOptimalPrice(input: DynamicPricingInput): Promise<DynamicPricingOutput> {
  return dynamicPricingFlow(input);
}

const prompt = ai.definePrompt({
  name: 'dynamicPricingPrompt',
  input: {schema: DynamicPricingInputSchema},
  output: {schema: DynamicPricingOutputSchema},
  prompt: `You are an AI-powered pricing tool for hotels.

You will be provided with the current date, room type, current price, occupancy rate, historical data, and information about local events.

Based on this information, you will suggest an optimal price for the room to maximize revenue.

Current Date: {{{currentDate}}}
Room Type: {{{roomType}}}
Current Price: {{{currentPrice}}}
Occupancy Rate: {{{occupancyRate}}}
Historical Data: {{{historicalData}}}
Local Events: {{{localEvents}}}

Consider all these factors when determining the suggested price and provide a clear reasoning for your suggestion.

Output your reasoning and suggested price.
`,
});

const dynamicPricingFlow = ai.defineFlow(
  {
    name: 'dynamicPricingFlow',
    inputSchema: DynamicPricingInputSchema,
    outputSchema: DynamicPricingOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
