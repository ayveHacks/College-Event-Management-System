export default function StatCard({ title, value, icon: Icon, color, subtitle }) {
  const colorMap = {
    blue:   { bg: 'bg-blue-600/20',   text: 'text-blue-400',   border: 'border-blue-600/30' },
    purple: { bg: 'bg-purple-600/20', text: 'text-purple-400', border: 'border-purple-600/30' },
    green:  { bg: 'bg-emerald-600/20',text: 'text-emerald-400',border: 'border-emerald-600/30' },
    orange: { bg: 'bg-orange-600/20', text: 'text-orange-400', border: 'border-orange-600/30' },
    red:    { bg: 'bg-red-600/20',    text: 'text-red-400',    border: 'border-red-600/30' },
    teal:   { bg: 'bg-teal-600/20',   text: 'text-teal-400',   border: 'border-teal-600/30' },
    pink:   { bg: 'bg-pink-600/20',   text: 'text-pink-400',   border: 'border-pink-600/30' },
    yellow: { bg: 'bg-yellow-600/20', text: 'text-yellow-400', border: 'border-yellow-600/30' },
  };
  const c = colorMap[color] || colorMap.blue;

  return (
    <div className={`glass-card p-5 flex items-center gap-4 animate-fade-in border ${c.border}`}>
      <div className={`w-12 h-12 rounded-xl ${c.bg} flex items-center justify-center flex-shrink-0`}>
        {Icon && <Icon className={`text-2xl ${c.text}`} />}
      </div>
      <div>
        <p className="text-slate-400 text-xs font-medium uppercase tracking-wide">{title}</p>
        <p className={`text-2xl font-bold ${c.text} mt-0.5`}>{value ?? '—'}</p>
        {subtitle && <p className="text-slate-500 text-xs mt-0.5">{subtitle}</p>}
      </div>
    </div>
  );
}
