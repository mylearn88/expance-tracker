// ── Types ──────────────────────────────────────────────────────────────────
export interface Expense {
  _id: string;
  date: string;
  category: string;
  items: { name: string; amount: number }[];
  note?: string;
}

export function totalOf(expense: Expense) {
  return expense.items.reduce((s, i) => s + i.amount, 0);
}

function isSameMonth(date: Date, ref: Date) {
  return date.getMonth() === ref.getMonth() && date.getFullYear() === ref.getFullYear();
}

// ── KPI helpers ────────────────────────────────────────────────────────────
export function calcKPIs(expenses: Expense[], budget = 2000) {
  const now = new Date();
  const thisMonth = expenses.filter((e) => isSameMonth(new Date(e.date), now));
  const lastMonth = expenses.filter((e) => {
    const last = new Date(now.getFullYear(), now.getMonth() - 1, 1);
    return isSameMonth(new Date(e.date), last);
  });

  const total      = expenses.reduce((s, e) => s + totalOf(e), 0);
  const thisTotal  = thisMonth.reduce((s, e) => s + totalOf(e), 0);
  const lastTotal  = lastMonth.reduce((s, e) => s + totalOf(e), 0);
  const budgetUsed = Math.min((thisTotal / budget) * 100, 100);
  const savings    = lastTotal > 0 ? Math.max(0, ((lastTotal - thisTotal) / lastTotal) * 100) : 0;

  const catMap: Record<string, number> = {};
  thisMonth.forEach((e) => { catMap[e.category] = (catMap[e.category] || 0) + totalOf(e); });
  const topCat = Object.entries(catMap).sort((a, b) => b[1] - a[1])[0]?.[0] ?? '—';

  return { total, thisTotal, lastTotal, budgetUsed, topCat, savings };
}

// ── Chart data ─────────────────────────────────────────────────────────────
export function monthlyTrend(expenses: Expense[], months = 12) {
  const now = new Date();
  return Array.from({ length: months }, (_, i) => {
    const ref = new Date(now.getFullYear(), now.getMonth() - (months - 1 - i), 1);
    const total = expenses
      .filter((e) => isSameMonth(new Date(e.date), ref))
      .reduce((s, e) => s + totalOf(e), 0);
    return {
      month: ref.toLocaleDateString('en', { month: 'short', year: '2-digit' }),
      amount: +total.toFixed(2),
    };
  });
}

export function categoryTotals(expenses: Expense[]) {
  const map: Record<string, number> = {};
  expenses.forEach((e) => { map[e.category] = (map[e.category] || 0) + totalOf(e); });
  return Object.entries(map)
    .map(([name, value]) => ({ name, value: +value.toFixed(2) }))
    .sort((a, b) => b.value - a.value);
}

export function monthVsLastMonth(expenses: Expense[]) {
  const now  = new Date();
  const last = new Date(now.getFullYear(), now.getMonth() - 1, 1);
  const cats = new Set(expenses.map((e) => e.category));

  return [...cats].map((cat) => {
    const thisV = expenses
      .filter((e) => e.category === cat && isSameMonth(new Date(e.date), now))
      .reduce((s, e) => s + totalOf(e), 0);
    const lastV = expenses
      .filter((e) => e.category === cat && isSameMonth(new Date(e.date), last))
      .reduce((s, e) => s + totalOf(e), 0);
    return { category: cat.split(' ')[0], thisMonth: +thisV.toFixed(2), lastMonth: +lastV.toFixed(2) };
  }).filter((r) => r.thisMonth > 0 || r.lastMonth > 0);
}

export function dailySpend(expenses: Expense[], days = 30) {
  const now = new Date();
  return Array.from({ length: days }, (_, i) => {
    const d = new Date(now);
    d.setDate(now.getDate() - (days - 1 - i));
    const total = expenses
      .filter((e) => new Date(e.date).toDateString() === d.toDateString())
      .reduce((s, e) => s + totalOf(e), 0);
    return {
      day: d.toLocaleDateString('en', { month: 'short', day: 'numeric' }),
      amount: +total.toFixed(2),
    };
  });
}

// ── Insights ───────────────────────────────────────────────────────────────
export function generateInsights(expenses: Expense[]) {
  const now  = new Date();
  const last = new Date(now.getFullYear(), now.getMonth() - 1, 1);

  const thisMap: Record<string, number> = {};
  const lastMap: Record<string, number> = {};

  expenses.forEach((e) => {
    const v = totalOf(e);
    if (isSameMonth(new Date(e.date), now))  thisMap[e.category] = (thisMap[e.category] || 0) + v;
    if (isSameMonth(new Date(e.date), last)) lastMap[e.category] = (lastMap[e.category] || 0) + v;
  });

  const insights: string[] = [];

  Object.entries(thisMap)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 4)
    .forEach(([cat, val]) => {
      const prev = lastMap[cat];
      if (prev && prev > 0) {
        const pct = ((val - prev) / prev) * 100;
        if (Math.abs(pct) >= 5) {
          insights.push(pct > 0
            ? `⚠️ You spent ${pct.toFixed(0)}% more on ${cat} this month`
            : `✅ ${cat} costs dropped by ${Math.abs(pct).toFixed(0)}%`);
        }
      }
    });

  // Highest spend day (last 30 days)
  const daily = dailySpend(expenses, 30);
  const peak  = daily.reduce((m, d) => (d.amount > m.amount ? d : m), daily[0]);
  if (peak?.amount > 0) insights.push(`🔥 Highest spend day: ${peak.day} ($${peak.amount.toFixed(2)})`);

  // This month total vs last month
  const thisTotal = Object.values(thisMap).reduce((s, v) => s + v, 0);
  const lastTotal = Object.values(lastMap).reduce((s, v) => s + v, 0);
  if (lastTotal > 0) {
    const pct = ((thisTotal - lastTotal) / lastTotal) * 100;
    insights.push(pct > 0
      ? `📊 Overall spend is up ${pct.toFixed(0)}% vs last month`
      : `💚 Overall spend is down ${Math.abs(pct).toFixed(0)}% vs last month`);
  }

  return insights.slice(0, 5);
}

// ── Monthly comparison table ───────────────────────────────────────────────
export function monthlyComparison(expenses: Expense[], count = 6) {
  const now = new Date();
  const rows = Array.from({ length: count }, (_, i) => {
    const ref   = new Date(now.getFullYear(), now.getMonth() - (count - 1 - i), 1);
    const total = expenses
      .filter((e) => isSameMonth(new Date(e.date), ref))
      .reduce((s, e) => s + totalOf(e), 0);
    return {
      label: ref.toLocaleDateString('en', { month: 'short', year: 'numeric' }),
      total: +total.toFixed(2),
      count: expenses.filter((e) => isSameMonth(new Date(e.date), ref)).length,
    };
  });

  return rows.map((r, i) => ({
    ...r,
    change: i > 0 && rows[i - 1].total > 0
      ? +((r.total - rows[i - 1].total) / rows[i - 1].total * 100).toFixed(1)
      : null,
  }));
}

// ── CSV export ─────────────────────────────────────────────────────────────
export function exportToCSV(expenses: Expense[]) {
  const header = ['Date', 'Category', 'Items', 'Total', 'Note'];
  const rows = expenses.map((e) => [
    new Date(e.date).toLocaleDateString(),
    e.category,
    e.items.map((i) => `${i.name} ($${i.amount.toFixed(2)})`).join(' | '),
    totalOf(e).toFixed(2),
    e.note ?? '',
  ]);

  const csv = [header, ...rows].map((r) => r.map((c) => `"${c}"`).join(',')).join('\n');
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url  = URL.createObjectURL(blob);
  const a    = Object.assign(document.createElement('a'), {
    href: url,
    download: `expenses-${new Date().toISOString().slice(0, 10)}.csv`,
  });
  a.click();
  URL.revokeObjectURL(url);
}
