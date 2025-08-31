"use client"

import { useMemo } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { ChartContainer, ChartTooltip, ChartTooltipContent } from "@/components/ui/chart";
import { Pie, PieChart, Cell } from "recharts";
import type { Transaction, ExpenseCategory } from "@/lib/types";
import { expenseCategories } from "@/lib/types";

interface SpendingChartProps {
  transactions: Transaction[];
}

const chartColors = [
  'hsl(var(--chart-1))',
  'hsl(var(--chart-2))',
  'hsl(var(--chart-3))',
  'hsl(var(--chart-4))',
  'hsl(var(--chart-5))',
  '#f59e0b',
  '#10b981',
  '#3b82f6',
];


export default function SpendingChart({ transactions }: SpendingChartProps) {
  const chartData = useMemo(() => {
    const categoryTotals = transactions.reduce((acc, t) => {
      if (t.type === 'expense') {
        const category = t.category as ExpenseCategory;
        acc[category] = (acc[category] || 0) + t.amount;
      }
      return acc;
    }, {} as Record<ExpenseCategory, number>);

    return Object.entries(categoryTotals).map(([category, total], index) => ({
      name: expenseCategories[category as ExpenseCategory]?.label || 'Other',
      total,
      fill: chartColors[index % chartColors.length],
    })).sort((a,b) => b.total - a.total);
  }, [transactions]);

  const chartConfig = useMemo(() => {
    const config = {};
    chartData.forEach(item => {
      config[item.name] = { label: item.name };
    });
    return config;
  }, [chartData]);

  const totalExpenses = useMemo(() => chartData.reduce((acc, item) => acc + item.total, 0), [chartData]);
  
  const formatCurrency = (amount: number) =>
    new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(amount);

  return (
    <Card className="flex flex-col h-full">
      <CardHeader>
        <CardTitle>Spending Breakdown</CardTitle>
        <CardDescription>How your expenses are distributed across categories this month.</CardDescription>
      </CardHeader>
      <CardContent className="flex-1 flex items-center justify-center pb-0">
        <div className="w-full h-full min-h-[400px] flex items-center justify-center">
            {chartData.length > 0 ? (
              <ChartContainer config={chartConfig} className="mx-auto aspect-square max-h-[400px]">
                <PieChart>
                  <ChartTooltip
                    cursor={false}
                    content={<ChartTooltipContent hideLabel />}
                  />
                  <Pie
                    data={chartData}
                    dataKey="total"
                    nameKey="name"
                    innerRadius="60%"
                    strokeWidth={5}
                  >
                     {chartData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.fill} />
                      ))}
                  </Pie>
                </PieChart>
              </ChartContainer>
            ) : (
              <div className="flex flex-col items-center justify-center h-full text-center text-muted-foreground">
                <p className="text-lg font-medium">No expense data yet.</p>
                <p className="text-sm">Add some expenses to see your spending breakdown.</p>
              </div>
            )}
        </div>
      </CardContent>
       {chartData.length > 0 && (
         <div className="flex flex-col p-6 pt-2">
            <div className="flex-1 grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-x-4 gap-y-2 text-sm">
                {chartData.map(item => (
                    <div key={item.name} className="flex items-center gap-2">
                        <div className="h-2.5 w-2.5 rounded-full" style={{backgroundColor: item.fill}} />
                        <span className="text-muted-foreground">{item.name}</span>
                        <span className="font-medium ml-auto">{formatCurrency(item.total)}</span>
                    </div>
                ))}
            </div>
            <div className="font-semibold text-lg text-right mt-4 border-t pt-2">
                Total: {formatCurrency(totalExpenses)}
            </div>
         </div>
       )}
    </Card>
  );
}
