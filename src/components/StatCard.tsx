// Define strict TypeScript interface for properties passed down to this component
interface StatCardProps {
  title: string;
  value: string | number;
  unit?: string;
  iconColor?: 'blue' | 'emerald' | 'rose' | 'slate';
}

export function StatCard({ title, value, unit, iconColor = 'slate' }: StatCardProps) {
  // Map standard tailwind color profiles based on alert priorities
  const colorMap = {
    blue: { bg: 'bg-blue-50', text: 'text-blue-600', border: 'border-blue-100' },
    emerald: { bg: 'bg-emerald-50', text: 'text-emerald-600', border: 'border-emerald-100' },
    rose: { bg: 'bg-rose-50', text: 'text-rose-600', border: 'border-rose-100' },
    slate: { bg: 'bg-slate-50', text: 'text-slate-600', border: 'border-slate-100' }
  };

  const selectedColor = colorMap[iconColor];

  return (
    <div className={`bg-white p-5 rounded-xl shadow-xs border ${selectedColor.border} flex items-center justify-between transition-all hover:shadow-sm`}>
      <div className="space-y-1">
        <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
          {title}
        </p>
        <p className="text-3xl font-bold text-slate-800 tracking-tight">
          {value}
          {unit && (
            <span className="text-sm font-medium text-slate-400 ml-1.5 lowercase">
              {unit}
            </span>
          )}
        </p>
      </div>

      {/* Decorative pulse indicator ring tailored to data condition */}
      <div className={`h-10 w-10 rounded-full ${selectedColor.bg} flex items-center justify-center`}>
        <span className={`h-2.5 w-2.5 rounded-full ${selectedColor.text} bg-current animate-pulse`} />
      </div>
    </div>
  );
}