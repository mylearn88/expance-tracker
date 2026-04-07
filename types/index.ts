import type { DefaultSession } from 'next-auth';

export {};

// ── Domain types ─────────────────────────────────────────────────────────────
export interface ExpenseItem {
  name: string;
  amount: number;
}

export interface Expense {
  _id: string;
  date: string;
  category: string;
  items: ExpenseItem[];
  note?: string;
  amount: number; // server-computed total
  createdAt?: string;
}

export interface ExpenseFilters {
  category?: string;
  startDate?: string;
  endDate?: string;
  search?: string;
}

declare module 'next-auth' {
  interface Session {
    user: {
      id: string;
      role: 'user' | 'admin';
    } & DefaultSession['user'];
  }

  interface User {
    role?: 'user' | 'admin';
  }
}

declare module 'next-auth/jwt' {
  interface JWT {
    id?: string;
    role?: 'user' | 'admin';
  }
}
