const COLORS = {
  ERROR: 'bg-red-100 text-red-700 border-red-300',
  WARN:  'bg-yellow-100 text-yellow-700 border-yellow-300',
  INFO:  'bg-blue-100 text-blue-700 border-blue-300',
  DEBUG: 'bg-gray-100 text-gray-600 border-gray-300',
};

export default function LevelBadge({ level }) {
  const cls = COLORS[level] ?? COLORS.DEBUG;
  return (
    <span className={`inline-block px-2 py-0.5 text-xs font-semibold rounded border ${cls}`}>
      {level}
    </span>
  );
}
