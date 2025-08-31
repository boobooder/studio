"use server";

import { categorizeTransaction } from "@/ai/flows/categorize-transactions";
import { provideBudgetStatusAlerts } from "@/ai/flows/budget-status-alerts";
import type { BudgetStatusAlertsInput } from "@/ai/flows/budget-status-alerts";
import { expenseCategories } from "@/lib/types";

export async function getCategorySuggestion(description: string): Promise<string | null> {
  if (!description || description.trim().length < 5) {
    return null;
  }
  try {
    const result = await categorizeTransaction({ transactionDescription: description });
    
    // Normalize AI-suggested category to match our predefined keys
    const normalizedCategory = result.category.toLowerCase().replace(/s$/, '').replace(/\s+/g, '');
    
    const validCategories = Object.keys(expenseCategories);
    
    if (validCategories.includes(normalizedCategory)) {
        return normalizedCategory;
    }
    
    // Simple keyword matching as a fallback
    for (const cat of validCategories) {
        if(normalizedCategory.includes(cat)) {
            return cat;
        }
    }

    return null;
  } catch (error) {
    console.error("Error getting category suggestion:", error);
    return null;
  }
}

export async function getBudgetAdvice(input: BudgetStatusAlertsInput): Promise<string> {
  try {
    const { alertMessage } = await provideBudgetStatusAlerts(input);
    return alertMessage;
  } catch (error) {
    console.error("Error getting budget advice:", error);
    return "Sorry, I couldn't get any advice at this moment. Please try again later.";
  }
}
