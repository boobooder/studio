"use client";

import { useState, useMemo, useEffect } from "react";
import { collection, addDoc, onSnapshot, doc, deleteDoc, query, orderBy, writeBatch } from "firebase/firestore";
import { db } from "@/lib/firebase";
import type { Transaction } from "@/lib/types";
import BudgetHeader from "@/components/budget-header";
import SummaryCards from "@/components/budget-summary-card";
import TransactionForm from "@/components/transaction-form-card";
import SpendingChart from "@/components/spending-chart-card";
import TransactionsList from "@/components/transactions-table";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/hooks/use-auth";
import { useRouter } from "next/navigation";
import { LoaderCircle } from "lucide-react";

const initialTransactions: Transaction[] = [
  { id: '1', type: 'income', amount: 4500, description: 'Monthly Salary', category: 'income', date: new Date(new Date().setDate(1)) },
  { id: '2', type: 'expense', amount: 85.50, description: 'Weekly groceries', category: 'food', date: new Date(new Date().setDate(2)) },
  { id: '3', type: 'expense', amount: 1200, description: 'Rent payment', category: 'housing', date: new Date(new Date().setDate(5)) },
  { id: '4', type: 'expense', amount: 45.00, description: 'Dinner with friends', category: 'food', date: new Date(new Date().setDate(7)) },
  { id: '5', type: 'expense', amount: 75.00, description: 'New jacket', category: 'shopping', date: new Date(new Date().setDate(10)) },
  { id: '6', type: 'expense', amount: 60.00, description: 'Gasoline', category: 'transport', date: new Date(new Date().setDate(12)) },
];


export default function Dashboard() {
  const { user, loading } = useAuth();
  const router = useRouter();
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [monthlyGoal, setMonthlyGoal] = useState(2000);
  const { toast } = useToast();

  useEffect(() => {
    if (!loading && !user) {
      router.push('/login');
    }
  }, [user, loading, router]);

  useEffect(() => {
    if (user) {
      const savedGoal = localStorage.getItem(`monthlyGoal_${user.uid}`);
      if (savedGoal) {
        setMonthlyGoal(JSON.parse(savedGoal));
      }

      const transactionsCollection = collection(db, "users", user.uid, "transactions");
      const q = query(transactionsCollection, orderBy("date", "desc"));
      
      const unsubscribe = onSnapshot(q, (querySnapshot) => {
        if (querySnapshot.empty) {
          const seedTransactions = async () => {
            try {
              const batch = writeBatch(db);
              initialTransactions.forEach((t) => {
                const { id, ...transactionData } = t;
                const docRef = doc(collection(db, "users", user.uid, "transactions"));
                batch.set(docRef, transactionData);
              });
              await batch.commit();
            } catch (error) {
              console.error("Error seeding transactions: ", error);
            }
          };
          seedTransactions();
        } else {
            const transactionsData: Transaction[] = [];
            querySnapshot.forEach((doc) => {
              const data = doc.data();
              transactionsData.push({
                id: doc.id,
                ...data,
                date: data.date.toDate(),
              } as Transaction);
            });
            setTransactions(transactionsData);
        }
      }, (error) => {
          console.error("Error fetching transactions:", error);
          toast({
              title: "Error",
              description: "Could not fetch transactions.",
              variant: "destructive",
          });
      });

      return () => unsubscribe();
    } else {
        // Clear transactions when user logs out
        setTransactions([]);
    }
  }, [user, toast]);
  
  useEffect(() => {
    if (user) {
      localStorage.setItem(`monthlyGoal_${user.uid}`, JSON.stringify(monthlyGoal));
    }
  }, [monthlyGoal, user]);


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

  const handleAddTransaction = async (transaction: Omit<Transaction, "id">) => {
    if (!user) return;
    try {
      await addDoc(collection(db, "users", user.uid, "transactions"), {
        ...transaction,
      });
    } catch (error) {
       console.error("Error adding transaction: ", error);
       toast({
         title: "Error",
         description: "Could not add transaction to Firestore.",
         variant: "destructive",
       });
    }
  };

  const handleDeleteTransaction = async (id: string) => {
    if (!user) return;
     try {
      await deleteDoc(doc(db, "users", user.uid, "transactions", id));
    } catch (error) {
      console.error("Error deleting transaction: ", error);
      toast({
        title: "Error",
        description: "Could not delete transaction.",
        variant: "destructive",
      });
    }
  }

  const expenseTransactions = useMemo(() => transactions.filter(t => t.type === 'expense'), [transactions]);

  if (loading || !user) {
    return (
      <div className="flex min-h-screen w-full flex-col items-center justify-center">
        <LoaderCircle className="h-12 w-12 animate-spin text-primary" />
        <p className="mt-4 text-muted-foreground">Loading your budget...</p>
      </div>
    );
  }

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
