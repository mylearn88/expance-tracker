'use client';

import { useState, useEffect, useRef, useCallback } from 'react';

export const CATEGORIES = [
  'Food & Dining', 'Transportation', 'Shopping', 'Entertainment',
  'Healthcare', 'Housing', 'Utilities', 'Education', 'Travel', 'Other',
];

const emptyItem = () => ({ name: '', amount: '' });
const today = () => new Date().toISOString().split('T')[0];

export default function ExpenseForm({ initialData, onSubmit, submitLabel = 'Submit', disabled = false }) {
  const [form, setForm] = useState({ date: today(), category: '', note: '', items: [emptyItem()] });
  const [errors, setErrors] = useState({});

  // AI suggestion state
  const [suggestion, setSuggestion] = useState('');
  const [aiStatus, setAiStatus] = useState('idle'); // idle | loading | ready | error
  const debounceTimer = useRef(null);
  const noteRef = useRef(null);
  const lastFetchedText = useRef('');

  // Rewrite context menu state
  const [contextMenu, setContextMenu] = useState(null); // { x, y, selStart, selEnd, selectedText }
  const [rewriteStatus, setRewriteStatus] = useState('idle'); // idle | loading
  const contextMenuRef = useRef(null);

  useEffect(() => {
    if (initialData) {
      setForm({
        date: new Date(initialData.date).toISOString().split('T')[0],
        category: initialData.category,
        note: initialData.note || '',
        items: initialData.items.map(i => ({ name: i.name, amount: String(i.amount) })),
      });
    }
  }, [initialData]);

  // Fetch suggestion with debounce whenever note changes
  const fetchSuggestion = useCallback((text) => {
    clearTimeout(debounceTimer.current);

    if (!text || text.trim().length < 4) {
      setSuggestion('');
      setAiStatus('idle');
      return;
    }

    setAiStatus('loading');

    debounceTimer.current = setTimeout(async () => {
      if (lastFetchedText.current === text.trim()) return;
      lastFetchedText.current = text.trim();

      try {
        const res = await fetch('/api/ai-suggest', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ text }),
        });
        const data = await res.json();

        if (data.suggestion) {
          setSuggestion(data.suggestion);
          setAiStatus('ready');
        } else {
          setSuggestion('');
          setAiStatus('idle');
        }
      } catch {
        setSuggestion('');
        setAiStatus('idle');
      }
    }, 800);
  }, []);

  const acceptSuggestion = useCallback(() => {
    if (!suggestion) return;
    const newNote = form.note.trimEnd() + ' ' + suggestion;
    setForm(p => ({ ...p, note: newNote }));
    setSuggestion('');
    setAiStatus('idle');
    lastFetchedText.current = newNote.trim();
    noteRef.current?.focus();
  }, [suggestion, form.note]);

  const dismissSuggestion = () => {
    setSuggestion('');
    setAiStatus('idle');
  };

  // Context menu: show on right-click only when text is selected
  const handleNoteContextMenu = (e) => {
    const textarea = noteRef.current;
    if (!textarea) return;
    const { selectionStart, selectionEnd } = textarea;
    const selectedText = form.note.slice(selectionStart, selectionEnd);
    if (!selectedText.trim()) return; // fall through to browser default
    e.preventDefault();
    setContextMenu({ x: e.clientX, y: e.clientY, selStart: selectionStart, selEnd: selectionEnd, selectedText });
  };

  const closeContextMenu = useCallback(() => setContextMenu(null), []);

  // Close context menu on outside click or scroll
  useEffect(() => {
    if (!contextMenu) return;
    const handle = (e) => {
      if (contextMenuRef.current && !contextMenuRef.current.contains(e.target)) closeContextMenu();
    };
    document.addEventListener('mousedown', handle);
    document.addEventListener('scroll', closeContextMenu, true);
    return () => {
      document.removeEventListener('mousedown', handle);
      document.removeEventListener('scroll', closeContextMenu, true);
    };
  }, [contextMenu, closeContextMenu]);

  const handleRewrite = async () => {
    if (!contextMenu) return;
    const { selStart, selEnd, selectedText } = contextMenu;
    setRewriteStatus('loading');
    try {
      const res = await fetch('/api/ai-rewrite', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text: selectedText }),
      });
      const data = await res.json();
      if (data.rewritten) {
        const newNote = form.note.slice(0, selStart) + data.rewritten + form.note.slice(selEnd);
        setForm(p => ({ ...p, note: newNote }));
        lastFetchedText.current = newNote.trim();
      }
    } catch {
      // silently fail — user keeps original text
    } finally {
      setRewriteStatus('idle');
      closeContextMenu();
      noteRef.current?.focus();
    }
  };

  const total = form.items.reduce((s, i) => s + (parseFloat(i.amount) || 0), 0);

  const setField = (k, v) => {
    setForm(p => ({ ...p, [k]: v }));
    if (k === 'note') fetchSuggestion(v);
    if (errors[k]) setErrors(p => ({ ...p, [k]: '' }));
  };

  const setItem = (idx, k, v) => {
    const items = form.items.map((it, i) => i === idx ? { ...it, [k]: v } : it);
    setForm(p => ({ ...p, items }));
    if (errors[`item_${idx}_${k}`]) setErrors(p => ({ ...p, [`item_${idx}_${k}`]: '' }));
  };

  const addItem = () => setForm(p => ({ ...p, items: [...p.items, emptyItem()] }));

  const removeItem = (idx) => {
    if (form.items.length === 1) return;
    setForm(p => ({ ...p, items: p.items.filter((_, i) => i !== idx) }));
  };

  const validate = () => {
    const errs = {};
    if (!form.date) errs.date = 'Required';
    if (!form.category) errs.category = 'Required';
    form.items.forEach((it, i) => {
      if (!it.name.trim()) errs[`item_${i}_name`] = 'Required';
      if (!it.amount || parseFloat(it.amount) <= 0) errs[`item_${i}_amount`] = 'Must be > 0';
    });
    return errs;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length) { setErrors(errs); return; }
    await onSubmit({
      ...form,
      items: form.items.map(it => ({ name: it.name.trim(), amount: parseFloat(it.amount) })),
    });
  };

  const inp = (hasErr) =>
    `w-full px-3 py-2 rounded-xl border text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400 transition-colors ${
      hasErr ? 'border-red-400 bg-red-50' : 'border-slate-200 hover:border-slate-300'
    }`;

  return (
    <form onSubmit={handleSubmit} className="space-y-4" noValidate>

      {/* Date + Category */}
      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="block text-xs font-medium text-gray-600 mb-1">Date *</label>
          <input type="date" value={form.date} onChange={e => setField('date', e.target.value)}
            disabled={disabled} className={inp(errors.date)} />
          {errors.date && <p className="text-red-500 text-xs mt-1">{errors.date}</p>}
        </div>
        <div>
          <label className="block text-xs font-medium text-gray-600 mb-1">Category *</label>
          <select value={form.category} onChange={e => setField('category', e.target.value)}
            disabled={disabled} className={inp(errors.category)}>
            <option value="">Select…</option>
            {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
          </select>
          {errors.category && <p className="text-red-500 text-xs mt-1">{errors.category}</p>}
        </div>
      </div>

      {/* Items */}
      <div>
        <div className="flex justify-between items-center mb-2">
          <label className="text-xs font-medium text-gray-600">Items *</label>
          <span className="text-xs font-semibold text-indigo-600">Total: {total.toFixed(2)} PKR</span>
        </div>
        <div className="space-y-2">
          {form.items.map((item, idx) => (
            <div key={idx} className="flex gap-2 items-start">
              <div className="flex-1">
                <input
                  type="text"
                  placeholder="Item name"
                  value={item.name}
                  onChange={e => setItem(idx, 'name', e.target.value)}
                  disabled={disabled}
                  className={inp(errors[`item_${idx}_name`])}
                />
                {errors[`item_${idx}_name`] && (
                  <p className="text-red-500 text-xs mt-0.5">{errors[`item_${idx}_name`]}</p>
                )}
              </div>
              <div className="w-28">
                <input
                  type="number"
                  placeholder="Amount"
                  value={item.amount}
                  onChange={e => setItem(idx, 'amount', e.target.value)}
                  min="0.01" step="0.01"
                  disabled={disabled}
                  className={inp(errors[`item_${idx}_amount`])}
                />
                {errors[`item_${idx}_amount`] && (
                  <p className="text-red-500 text-xs mt-0.5">{errors[`item_${idx}_amount`]}</p>
                )}
              </div>
              <button type="button" onClick={() => removeItem(idx)} disabled={form.items.length === 1 || disabled}
                className="mt-1.5 w-7 h-7 flex items-center justify-center rounded-lg text-gray-400 hover:text-red-500 hover:bg-red-50 disabled:opacity-30 transition-colors">
                ✕
              </button>
            </div>
          ))}
        </div>
        <button type="button" onClick={addItem} disabled={disabled}
          className="mt-2 w-full py-2 rounded-xl border border-dashed border-indigo-300 text-indigo-500 text-sm hover:bg-indigo-50 transition-colors disabled:opacity-50">
          + Add Item
        </button>
      </div>

      {/* Note field with AI inline suggestion */}
      <div>
        <div className="flex items-center justify-between mb-1">
          <label className="text-xs font-medium text-gray-600">Note (optional)</label>
          {aiStatus === 'loading' && (
            <span className="text-xs text-indigo-400 flex items-center gap-1">
              <span className="inline-block w-2 h-2 bg-indigo-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
              <span className="inline-block w-2 h-2 bg-indigo-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
              <span className="inline-block w-2 h-2 bg-indigo-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
            </span>
          )}
        </div>

        {/* Textarea with ghost text overlay */}
        <div className="relative">

          {/* Ghost text layer */}
          {suggestion && (
            <div
              aria-hidden="true"
              className="absolute top-0 left-0 right-0 px-3 py-2 text-sm pointer-events-none overflow-hidden rounded-xl"
              style={{
                fontFamily: 'inherit',
                lineHeight: '1.5',
                whiteSpace: 'pre-wrap',
                wordBreak: 'break-word',
                minHeight: '4rem',
              }}
            >
              <span style={{ color: 'transparent' }}>{form.note}</span>
              <span style={{ color: '#a5b4fc' }}>{' ' + suggestion}</span>
            </div>
          )}

          <textarea
            ref={noteRef}
            value={form.note}
            onChange={e => setField('note', e.target.value)}
            onKeyDown={e => {
              if (e.key === 'Tab' && suggestion) {
                e.preventDefault();
                acceptSuggestion();
              }
              if (e.key === 'Escape') dismissSuggestion();
            }}
            onContextMenu={handleNoteContextMenu}
            placeholder="Start typing your expense note… AI will suggest as you type"
            rows={3}
            disabled={disabled}
            className="relative w-full px-3 py-2 rounded-xl border border-slate-200 hover:border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400 resize-none disabled:opacity-60"
            style={{ background: suggestion ? 'transparent' : 'white', lineHeight: '1.5' }}
          />
        </div>

        {/* Suggestion accept bar */}
        {aiStatus === 'ready' && suggestion && (
          <div className="mt-1.5 flex items-center gap-2 px-3 py-2 bg-indigo-50 border border-indigo-200 rounded-xl">
            <span className="text-indigo-400 text-sm shrink-0">✨</span>
            <p className="text-sm text-indigo-700 flex-1 font-medium truncate">
              {form.note.trimEnd()}{' '}
              <span className="text-indigo-400 font-normal">{suggestion}</span>
            </p>
            <div className="flex items-center gap-1.5 shrink-0">
              <kbd className="text-xs bg-white border border-slate-200 text-slate-500 px-1.5 py-0.5 rounded font-mono">Tab</kbd>
              <button
                type="button"
                onClick={acceptSuggestion}
                className="text-xs px-2.5 py-1 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors font-medium"
              >
                Accept
              </button>
              <button
                type="button"
                onClick={dismissSuggestion}
                className="text-xs px-1.5 py-1 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
              >
                ✕
              </button>
            </div>
          </div>
        )}
      </div>

      <button type="submit" disabled={disabled}
        className="w-full bg-indigo-600 text-white py-3 rounded-xl font-semibold text-sm hover:bg-indigo-700 disabled:opacity-60 disabled:cursor-not-allowed transition-colors">
        {submitLabel}
      </button>

      {/* Rewrite context menu */}
      {contextMenu && (
        <div
          ref={contextMenuRef}
          style={{ position: 'fixed', top: contextMenu.y, left: contextMenu.x, zIndex: 9999 }}
          className="bg-white border border-slate-200 rounded-xl shadow-lg py-1 min-w-[160px]"
        >
          <button
            type="button"
            onClick={handleRewrite}
            disabled={rewriteStatus === 'loading'}
            className="w-full flex items-center gap-2.5 px-3 py-2 text-sm text-slate-700 hover:bg-indigo-50 hover:text-indigo-700 transition-colors disabled:opacity-60"
          >
            {rewriteStatus === 'loading' ? (
              <>
                <span className="inline-block w-3.5 h-3.5 border-2 border-indigo-400 border-t-transparent rounded-full animate-spin" />
                Rewriting…
              </>
            ) : (
              <>
                <span>✨</span>
                Rewrite
              </>
            )}
          </button>
        </div>
      )}
    </form>
  );
}
