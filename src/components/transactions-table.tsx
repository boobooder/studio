"use client";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Card, CardHeader, CardTitle, CardContent, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import type { Transaction } from "@/lib/types";
import { allCategories } from "@/lib/types";
import { format } from "date-fns";
import { ArrowUpCircle, ArrowDownCircle, Trash2 } from "lucide-react";

interface TransactionsListProps {
  transactions: Transaction[];
  onDeleteTransaction: (id: string) => void;
}

export default function TransactionsList({ transactions, onDeleteTransaction }: TransactionsListProps) {
  const formatCurrency = (amount: number) =>
    new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(amount);

  return (
    <Card>
      <CardHeader>
        <CardTitle>Recent Transactions</CardTitle>
        <CardDescription>A list of your recent income and expenses.</CardDescription>
      </CardHeader>
      <CardContent>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="hidden sm:table-cell">Type</TableHead>
              <TableHead>Description</TableHead>
              <TableHead className="hidden md:table-cell">Category</TableHead>
              <TableHead className="hidden md:table-cell">Date</TableHead>
              <TableHead className="text-right">Amount</TableHead>
              <TableHead className="w-[40px]"></TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {transactions.length > 0 ? (
              transactions.map((t) => {
                const CategoryIcon = allCategories[t.category]?.icon;
                return (
                  <TableRow key={t.id}>
                    <TableCell className="hidden sm:table-cell">
                      {t.type === "income" ? (
                        <ArrowUpCircle className="h-5 w-5 text-green-500" />
                      ) : (
                        <ArrowDownCircle className="h-5 w-5 text-red-500" />
                      )}
                    </TableCell>
                    <TableCell>
                      <div className="font-medium">{t.description}</div>
                      <div className="text-xs text-muted-foreground md:hidden">
                        {format(t.date, "MMM d, yyyy")}
                      </div>
                    </TableCell>
                    <TableCell className="hidden md:table-cell">
                      <Badge variant="outline" className="flex w-fit items-center gap-1.5">
                        {CategoryIcon && <CategoryIcon className="h-3.5 w-3.5" />}
                        {allCategories[t.category]?.label}
                      </Badge>
                    </TableCell>
                    <TableCell className="hidden md:table-cell">{format(t.date, "PPP")}</TableCell>
                    <TableCell
                      className={`text-right font-medium ${
                        t.type === "income" ? "text-green-600" : ""
                      }`}
                    >
                      {t.type === 'expense' && '-'}{formatCurrency(t.amount)}
                    </TableCell>
                    <TableCell>
                        <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => onDeleteTransaction(t.id)}>
                            <Trash2 className="h-4 w-4 text-muted-foreground"/>
                        </Button>
                    </TableCell>
                  </TableRow>
                );
              })
            ) : (
              <TableRow>
                <TableCell colSpan={6} className="h-24 text-center">
                  No transactions yet.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
}
