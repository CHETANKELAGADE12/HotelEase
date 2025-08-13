"use server";

import { suggestOptimalPrice, type DynamicPricingInput } from "@/ai/flows/dynamic-pricing-ai";
import { z } from "zod";

const DynamicPricingInputSchema = z.object({
  currentDate: z.string(),
  roomType: z.string(),
  currentPrice: z.number(),
  occupancyRate: z.number(),
  historicalData: z.string(),
  localEvents: z.string().optional(),
});

export async function getOptimalPrice(input: DynamicPricingInput) {
  const parsedInput = DynamicPricingInputSchema.parse(input);
  try {
    const result = await suggestOptimalPrice(parsedInput);
    return result;
  } catch (error) {
    console.error("Error in getOptimalPrice server action:", error);
    throw new Error("Failed to get pricing suggestion from AI.");
  }
}
