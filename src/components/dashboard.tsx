"use client";

import { useState, useMemo, useEffect } from "react";
import type { Transaction } from "@/lib/types";
import BudgetHeader from "@/components/budget-header";
import SummaryCards from "@/components/budget-summary-card";
import TransactionForm from "@/components/transaction-form-card";
import SpendingChart from "@/components/spending-chart-card";
import BudgetAlert from "@/components/budget-alert-card";
import TransactionsList from "@/components/transactions-table";

const initialTransactions: Transaction[] = [
  { id: '1', type: 'income', amount: 4500, description: 'Monthly Salary', category: 'income', date: new Date(new Date().setDate(1)) },
  { id: '2', type: 'expense', amount: 85.50, description: 'Weekly groceries', category: 'food', date: new Date(new Date().setDate(2)) },
  { id: '3', type: 'expense', amount: 1200, description: 'Rent payment', category: 'housing', date: new Date(new Date().setDate(5)) },
  { id: '4', type: 'expense', amount: 45.00, description: 'Dinner with friends', category: 'food', date: new Date(new Date().setDate(7)) },
  { id: '5', type: 'expense', amount: 75.00, description: 'New jacket', category: 'shopping', date: new Date(new Date().setDate(10)) },
  { id: '6', type: 'expense', amount: 60.00, description: 'Gasoline', category: 'transport', date: new Date(new Date().setDate(12)) },
];


export default function Dashboard() {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [monthlyGoal, setMonthlyGoal] = useState(2000);

  useEffect(() => {
    const storedTransactions = localStorage.getItem('transactions');
    const storedGoal = localStorage.getItem('monthlyGoal');
    if (storedTransactions) {
      setTransactions(JSON.parse(storedTransactions, (key, value) => {
        if (key === 'date') return new Date(value);
        return value;
      }));
    } else {
      setTransactions(initialTransactions);
    }
    if (storedGoal) {
      setMonthlyGoal(JSON.parse(storedGoal));
    }
  }, []);

  useEffect(() => {
    localStorage.setItem('transactions', JSON.stringify(transactions));
  }, [transactions]);
  
  useEffect(() => {
    localStorage.setItem('monthlyGoal', JSON.stringify(monthlyGoal));
  }, [monthlyGoal]);

  const { totalIncome, totalExpenses } = useMemo(() => {
    return transactions.reduce(
      (acc, t) => {
        if (t.type === 'income') acc.totalIncome += t.amount;
        else acc.totalExpenses += t.amount;
        return acc;
      },
      { totalIncome: 0, totalExpenses: 0 }
    );
  }, [transactions]);
  
  const remainingBudget = totalIncome - totalExpenses;
  const remainingInGoal = monthlyGoal - totalExpenses;

  const handleAddTransaction = (transaction: Omit<Transaction, "id">) => {
    const newTransaction = { ...transaction, id: crypto.randomUUID() };
    setTransactions((prev) => [newTransaction, ...prev]);
  };

  const handleDeleteTransaction = (id: string) => {
    setTransactions(prev => prev.filter(t => t.id !== id));
  }

  const expenseTransactions = useMemo(() => transactions.filter(t => t.type === 'expense'), [transactions]);

  return (
    <div className="flex min-h-screen w-full flex-col">
      <BudgetHeader />
      <main className="flex flex-1 flex-col gap-4 p-4 md:gap-8 md:p-8">
        <div className="grid gap-4 md:grid-cols-2 md:gap-8 lg:grid-cols-3">
          <SummaryCards 
            totalIncome={totalIncome}
            totalExpenses={totalExpenses}
            remainingBudget={remainingBudget}
            monthlyGoal={monthlyGoal}
            setMonthlyGoal={setMonthlyGoal}
            remainingInGoal={remainingInGoal}
          />
        </div>
        <div className="grid gap-4 md:gap-8 lg:grid-cols-2 xl:grid-cols-3">
            <div className="xl:col-span-1 flex flex-col gap-4">
              <TransactionForm onAddTransaction={handleAddTransaction} />
              <BudgetAlert 
                monthlyGoal={monthlyGoal}
                totalIncome={totalIncome}
                totalExpenses={totalExpenses}
                remainingBudget={remainingBudget}
              />
            </div>
            <div className="xl:col-span-2">
                <SpendingChart transactions={expenseTransactions} />
            </div>
        </div>
        <TransactionsList transactions={transactions} onDeleteTransaction={handleDeleteTransaction} />
      </main>
    </div>
  );
}
