import { UtensilsCrossed, ShoppingBag, Car, Receipt, Home, Heart, Ticket, MoreHorizontal, Landmark, type LucideIcon } from 'lucide-react';
import type { ComponentType } from 'react';
import type { Timestamp } from 'firebase/firestore';


export type CategoryInfo = {
  label: string;
  icon: ComponentType<{ className?: string }> | LucideIcon;
};

export const expenseCategories = {
  food: { label: 'Food', icon: UtensilsCrossed },
  shopping: { label: 'Shopping', icon: ShoppingBag },
  transport: { label: 'Transport', icon: Car },
  bills: { label: 'Bills', icon: Receipt },
  housing: { label: 'Housing', icon: Home },
  health: { label: 'Health', icon: Heart },
  entertainment: { label: 'Entertainment', icon: Ticket },
  other: { label: 'Other', icon: MoreHorizontal },
} as const;

export const incomeCategory = {
  income: { label: 'Income', icon: Landmark }
} as const;

export const allCategories = { ...expenseCategories, ...incomeCategory };

export const categoryOptions = Object.entries(expenseCategories).map(([value, { label }]) => ({
  value,
  label,
}));

export type ExpenseCategory = keyof typeof expenseCategories;
export type TransactionCategory = ExpenseCategory | 'income';

export type Transaction = {
  id: string;
  type: 'income' | 'expense';
  amount: number;
  description: string;
  category: TransactionCategory;
  date: Date;
};

export type FirestoreTransaction = Omit<Transaction, 'id' | 'date'> & {
  date: Timestamp;
};
