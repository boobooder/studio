"use client";

import { useState, useCallback, useTransition } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Lightbulb, LoaderCircle } from "lucide-react";
import { getBudgetAdvice } from "@/app/actions";

interface BudgetAlertProps {
  monthlyGoal: number;
  totalIncome: number;
  totalExpenses: number;
  remainingBudget: number;
}

export default function BudgetAlert({ 
  monthlyGoal,
  totalIncome,
  totalExpenses,
  remainingBudget,
}: BudgetAlertProps) {
  const [advice, setAdvice] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const handleGetAdvice = useCallback(() => {
    startTransition(async () => {
      const result = await getBudgetAdvice({
        monthlyGoal,
        totalIncome,
        totalExpenses,
        remainingBudget,
      });
      setAdvice(result);
    });
  }, [monthlyGoal, totalIncome, totalExpenses, remainingBudget]);

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Lightbulb className="text-accent" />
          Smart Budgeting Tips
        </CardTitle>
        <CardDescription>Get AI-powered advice to improve your finances.</CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col items-center text-center gap-4">
        {isPending ? (
          <div className="flex items-center justify-center p-4">
            <LoaderCircle className="h-8 w-8 animate-spin text-primary" />
          </div>
        ) : advice ? (
          <p className="text-sm text-foreground">{advice}</p>
        ) : (
          <p className="text-sm text-muted-foreground">Click the button to get personalized financial advice based on your current budget.</p>
        )}
        <Button onClick={handleGetAdvice} disabled={isPending} className="w-full" variant="outline">
          {isPending ? "Getting Advice..." : "Get AI Advice"}
        </Button>
      </CardContent>
    </Card>
  );
}
