"use client";

import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Edit } from "lucide-react";
import SetGoalDialog from "@/components/set-goal-dialog";

interface SummaryCardsProps {
  totalIncome: number;
  totalExpenses: number;
  remainingBudget: number;
  monthlyGoal: number;
  setMonthlyGoal: (goal: number) => void;
  remainingInGoal: number;
}

export default function SummaryCards({
  totalIncome,
  totalExpenses,
  remainingBudget,
  monthlyGoal,
  setMonthlyGoal,
  remainingInGoal,
}: SummaryCardsProps) {
  const [isGoalDialogOpen, setIsGoalDialogOpen] = useState(false);

  const formatCurrency = (amount: number) =>
    new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(amount);

  const goalProgress = monthlyGoal > 0 ? (totalExpenses / monthlyGoal) * 100 : 0;
  const progressColor = goalProgress > 100 ? "bg-destructive" : "bg-primary";

  return (
    <>
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-2xl">Spending Goal</CardTitle>
          <CardDescription>Your progress for this month.</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex items-baseline justify-between">
            <div className="text-3xl font-bold">{formatCurrency(totalExpenses)}</div>
            <div className="text-sm text-muted-foreground">/ {formatCurrency(monthlyGoal)}</div>
          </div>
          <Progress value={goalProgress} className="mt-2 h-3" indicatorClassName={progressColor} />
          <div className="mt-2 flex justify-between text-sm">
            <span className={remainingInGoal < 0 ? "text-destructive" : "text-muted-foreground"}>
              {remainingInGoal >= 0 ? `${formatCurrency(remainingInGoal)} left` : `${formatCurrency(Math.abs(remainingInGoal))} over`}
            </span>
            <Button variant="ghost" size="sm" className="h-auto p-1" onClick={() => setIsGoalDialogOpen(true)}>
              <Edit className="h-3 w-3 mr-1" />
              Set Goal
            </Button>
          </div>
        </CardContent>
      </Card>
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-2xl">Total Income</CardTitle>
          <CardDescription>Your total earnings this month.</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="text-3xl font-bold text-green-600">{formatCurrency(totalIncome)}</div>
        </CardContent>
      </Card>
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-2xl">Net Balance</CardTitle>
          <CardDescription>Your income minus expenses.</CardDescription>
        </CardHeader>
        <CardContent>
          <div className={`text-3xl font-bold ${remainingBudget >= 0 ? 'text-foreground' : 'text-destructive'}`}>{formatCurrency(remainingBudget)}</div>
        </CardContent>
      </Card>

      <SetGoalDialog
        isOpen={isGoalDialogOpen}
        setIsOpen={setIsGoalDialogOpen}
        currentGoal={monthlyGoal}
        onSetGoal={setMonthlyGoal}
      />
    </>
  );
}
