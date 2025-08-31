'use server';

/**
 * @fileOverview A flow to provide budget status alerts and suggestions.
 *
 * - provideBudgetStatusAlerts - A function that provides budget status alerts and suggestions.
 * - BudgetStatusAlertsInput - The input type for the provideBudgetStatusAlerts function.
 * - BudgetStatusAlertsOutput - The return type for the provideBudgetStatusAlerts function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const BudgetStatusAlertsInputSchema = z.object({
  monthlyGoal: z.number().describe('The user-defined monthly spending goal.'),
  totalIncome: z.number().describe('The user\'s total income for the month.'),
  totalExpenses: z.number().describe('The user\'s total expenses for the month.'),
  remainingBudget: z.number().describe('The user\'s remaining budget for the month.'),
});
export type BudgetStatusAlertsInput = z.infer<typeof BudgetStatusAlertsInputSchema>;

const BudgetStatusAlertsOutputSchema = z.object({
  alertMessage: z.string().describe('An encouraging alert or a suggestion for spending reductions.'),
});
export type BudgetStatusAlertsOutput = z.infer<typeof BudgetStatusAlertsOutputSchema>;

export async function provideBudgetStatusAlerts(input: BudgetStatusAlertsInput): Promise<BudgetStatusAlertsOutput> {
  return provideBudgetStatusAlertsFlow(input);
}

const prompt = ai.definePrompt({
  name: 'budgetStatusAlertsPrompt',
  input: {schema: BudgetStatusAlertsInputSchema},
  output: {schema: BudgetStatusAlertsOutputSchema},
  prompt: `You are a personal finance advisor. Analyze the user's budget status and provide an appropriate alert message.

Here's the budget information:
- Monthly Goal: {{monthlyGoal}}
- Total Income: {{totalIncome}}
- Total Expenses: {{totalExpenses}}
- Remaining Budget: {{remainingBudget}}

If the user is on track to meet their goal (remaining budget is sufficient), provide an encouraging message.
If the user is not on track (remaining budget is insufficient), suggest specific spending reductions. Be concise.
`,
});

const provideBudgetStatusAlertsFlow = ai.defineFlow(
  {
    name: 'provideBudgetStatusAlertsFlow',
    inputSchema: BudgetStatusAlertsInputSchema,
    outputSchema: BudgetStatusAlertsOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
