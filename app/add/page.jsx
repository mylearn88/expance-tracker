'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import toast from 'sonner';
import ExpenseForm from '@/components/ExpenseForm';

export default function AddExpensePage() {
  const router = useRouter();
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (formData) => {
    setSubmitting(true);
    try {
      const res = await fetch('/api/expenses', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });
      const data = await res.json();
      if (data.success) {
        toast.success('Expense added!');
        router.push('/dashboard');
      } else {
        toast.error(data.error || 'Failed to add expense');
      }
    } catch {
      toast.error('Network error — please try again');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Navbar */}
      <nav className="bg-indigo-600 shadow-lg sticky top-0 z-40">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 py-4 flex items-center gap-3">
          <Link
            href="/dashboard"
            className="text-indigo-200 hover:text-white transition-colors text-sm font-medium"
          >
            ← Back
          </Link>
          <span className="text-indigo-400">/</span>
          <h1 className="text-xl font-bold text-white">Add Expense</h1>
        </div>
      </nav>

      <main className="max-w-lg mx-auto px-4 sm:px-6 py-10">
        <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-6 sm:p-8">
          <div className="mb-6">
            <h2 className="text-xl font-bold text-gray-800">New Expense</h2>
            <p className="text-gray-400 text-sm mt-1">Fill in the details below to record an expense.</p>
          </div>
          <ExpenseForm
            onSubmit={handleSubmit}
            submitLabel={submitting ? 'Adding...' : 'Add Expense'}
            disabled={submitting}
          />
        </div>
      </main>
    </div>
  );
}
