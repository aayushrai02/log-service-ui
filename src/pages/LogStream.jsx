import { useState, useEffect, useCallback } from 'react';
import { PieChart, Pie, Cell, Tooltip, Legend } from 'recharts';
import { fetchRecentLogs } from '../api';
import LogTable from '../components/LogTable';

const CHART_COLORS = { ERROR: '#f87171', WARN: '#fbbf24', OTHER: '#60a5fa' };
const LEVELS = ['ALL', 'INFO', 'WARN', 'ERROR', 'DEBUG'];

export default function LogStream({ onStatsUpdate, onTraceClick }) {
  const [logs, setLogs]               = useState([]);
  const [loading, setLoading]         = useState(true);
  const [error, setError]             = useState(null);
  const [lastRefreshed, setLastRefreshed] = useState(null);
  const [levelFilter, setLevelFilter] = useState('ALL');

  const load = useCallback(async () => {
    try {
      const data = await fetchRecentLogs();
      const list = Array.isArray(data) ? data : [];
      setLogs(list);
      setError(null);
      setLastRefreshed(new Date());
      if (onStatsUpdate) {
        onStatsUpdate({
          total: list.length,
          errors: list.filter((l) => l.level === 'ERROR').length,
          warns: list.filter((l) => l.level === 'WARN').length,
          services: new Set(list.map((l) => l.service).filter(Boolean)).size,
        });
      }
    } catch (e) {
      setError(`Failed to fetch logs: ${e.message}`);
    } finally {
      setLoading(false);
    }
  }, [onStatsUpdate]);

  useEffect(() => {
    load();
    const interval = setInterval(load, 5000);
    return () => clearInterval(interval);
  }, [load]);

  const filteredLogs = levelFilter === 'ALL' ? logs : logs.filter((l) => l.level === levelFilter);

  const errorCount = logs.filter((l) => l.level === 'ERROR').length;
  const warnCount  = logs.filter((l) => l.level === 'WARN').length;
  const otherCount = logs.length - errorCount - warnCount;

  const chartData = [
    { name: 'ERROR', value: errorCount, fill: CHART_COLORS.ERROR },
    { name: 'WARN',  value: warnCount,  fill: CHART_COLORS.WARN  },
    { name: 'OTHER', value: otherCount, fill: CHART_COLORS.OTHER },
  ].filter((d) => d.value > 0);

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-xl font-bold text-gray-900">Log Stream</h2>
          <p className="text-sm text-gray-500 mt-0.5">Last 100 logs — auto-refreshes every 5s</p>
        </div>
        <div className="flex items-center gap-3">
          <select
            value={levelFilter}
            onChange={(e) => setLevelFilter(e.target.value)}
            className="px-3 py-1.5 text-sm font-medium bg-white border border-gray-200 rounded-lg shadow-sm text-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            {LEVELS.map((l) => (
              <option key={l} value={l}>{l === 'ALL' ? 'All Levels' : l}</option>
            ))}
          </select>
          {lastRefreshed && (
            <span className="text-xs text-gray-400 font-medium">
              Updated {lastRefreshed.toLocaleTimeString()}
            </span>
          )}
          <button onClick={load}
            className="px-4 py-1.5 text-sm font-medium bg-white border border-gray-200 rounded-lg hover:bg-gray-50 shadow-sm text-gray-700 transition-colors">
            Refresh
          </button>
        </div>
      </div>

      <LogTable logs={filteredLogs} loading={loading} error={error} onTraceClick={onTraceClick} />

      {logs.length > 0 && (
        <div className="mt-5 bg-white rounded-xl border border-gray-200 shadow-sm p-4 inline-block">
          <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1">Level Distribution</p>
          <PieChart width={240} height={160}>
            <Pie data={chartData} cx={110} cy={75} innerRadius={35} outerRadius={60} dataKey="value" paddingAngle={2}>
              {chartData.map((entry, i) => <Cell key={i} fill={entry.fill} />)}
            </Pie>
            <Tooltip formatter={(value, name) => [value, name]} />
            <Legend iconSize={10} wrapperStyle={{ fontSize: '11px' }} />
          </PieChart>
        </div>
      )}
    </div>
  );
}
