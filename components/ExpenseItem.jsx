'use client';

import { useState } from 'react';

const CATEGORY_ICON = {
  'Food & Dining': '🍔', 'Transportation': '🚗', 'Shopping': '🛍️',
  'Entertainment': '🎬', 'Healthcare': '🏥', 'Housing': '🏠',
  'Utilities': '💡', 'Education': '📚', 'Travel': '✈️', 'Other': '💼',
};
const CATEGORY_BG = {
  'Food & Dining': 'bg-orange-100', 'Transportation': 'bg-blue-100',
  'Shopping': 'bg-pink-100', 'Entertainment': 'bg-purple-100',
  'Healthcare': 'bg-red-100', 'Housing': 'bg-yellow-100',
  'Utilities': 'bg-cyan-100', 'Education': 'bg-green-100',
  'Travel': 'bg-indigo-100', 'Other': 'bg-gray-100',
};

export default function ExpenseItem({ expense, onDelete, onEdit }) {
  const [expanded, setExpanded] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);

  const total = expense.items.reduce((s, i) => s + i.amount, 0);
  const icon = CATEGORY_ICON[expense.category] || '💼';
  const bg   = CATEGORY_BG[expense.category]   || 'bg-gray-100';

  const handleDeleteClick = () => {
    if (!confirmDelete) {
      setConfirmDelete(true);
      setTimeout(() => setConfirmDelete(false), 3000);
      return;
    }
    setDeleting(true);
    onDelete(expense._id).finally(() => setDeleting(false));
  };

  return (
    <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden hover:border-slate-200 transition-all">
      {/* Header row */}
      <div className="flex items-center gap-3 p-4">
        <div className={`${bg} w-10 h-10 rounded-xl flex items-center justify-center text-lg shrink-0`}>
          {icon}
        </div>

        <div className="flex-1 min-w-0">
          <p className="font-semibold text-gray-800 text-sm">{expense.category}</p>
          <p className="text-xs text-gray-400">
            {expense.items.length} item{expense.items.length !== 1 ? 's' : ''}
            {expense.note ? ` · ${expense.note}` : ''}
          </p>
        </div>

        <span className="font-bold text-gray-800 shrink-0">{total.toFixed(2)} <span className="text-xs font-normal text-gray-400">PKR</span></span>

        {/* Expand toggle */}
        <button onClick={() => setExpanded(p => !p)}
          className="p-1.5 rounded-lg text-gray-400 hover:text-indigo-600 hover:bg-indigo-50 transition-colors"
          title={expanded ? 'Collapse' : 'Expand'}>
          <svg xmlns="http://www.w3.org/2000/svg" className={`w-4 h-4 transition-transform ${expanded ? 'rotate-180' : ''}`} viewBox="0 0 20 20" fill="currentColor">
            <path fillRule="evenodd" d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z" clipRule="evenodd" />
          </svg>
        </button>

        {/* Edit */}
        <button onClick={() => onEdit(expense)}
          className="p-1.5 rounded-lg text-gray-400 hover:text-indigo-600 hover:bg-indigo-50 transition-colors">
          <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4" viewBox="0 0 20 20" fill="currentColor">
            <path d="M13.586 3.586a2 2 0 112.828 2.828l-.793.793-2.828-2.828.793-.793zM11.379 5.793L3 14.172V17h2.828l8.38-8.379-2.83-2.828z" />
          </svg>
        </button>

        {/* Delete */}
        <button onClick={handleDeleteClick} disabled={deleting}
          className={`p-1.5 rounded-lg transition-colors disabled:opacity-40 ${confirmDelete ? 'text-white bg-red-500' : 'text-gray-400 hover:text-red-500 hover:bg-red-50'}`}>
          {deleting
            ? <svg className="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z"/></svg>
            : <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M9 2a1 1 0 00-.894.553L7.382 4H4a1 1 0 000 2v10a2 2 0 002 2h8a2 2 0 002-2V6a1 1 0 100-2h-3.382l-.724-1.447A1 1 0 0011 2H9zM7 8a1 1 0 012 0v6a1 1 0 11-2 0V8zm5-1a1 1 0 00-1 1v6a1 1 0 102 0V8a1 1 0 00-1-1z" clipRule="evenodd"/></svg>
          }
        </button>
      </div>

      {/* Expanded items */}
      {expanded && (
        <div className="border-t border-slate-100 bg-slate-50 px-4 py-3">
          <div className="space-y-1.5">
            {expense.items.map((item, idx) => (
              <div key={idx} className="flex justify-between items-center text-sm">
                <span className="text-gray-600 flex items-center gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-indigo-300 shrink-0" />
                  {item.name}
                </span>
                <span className="font-medium text-gray-700">{item.amount.toFixed(2)} PKR</span>
              </div>
            ))}
          </div>
          <div className="flex justify-between items-center mt-2.5 pt-2 border-t border-slate-200 text-sm font-semibold text-gray-700">
            <span>Total</span>
            <span>{total.toFixed(2)} PKR</span>
          </div>
        </div>
      )}
    </div>
  );
}
