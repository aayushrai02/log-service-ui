import { useState } from 'react';
import LevelBadge from './LevelBadge';

function DetailPanel({ log }) {
  const fields = [
    { key: 'ID',        value: log.id },
    { key: 'Timestamp', value: log.timestamp ? new Date(log.timestamp).toLocaleString() : '—' },
    { key: 'Level',     value: log.level },
    { key: 'Service',   value: log.service },
    { key: 'Message',   value: log.message },
    { key: 'Trace ID',  value: log.traceId || '—' },
  ];

  return (
    <tr>
      <td colSpan={5} className="bg-blue-50/60 px-6 py-3 border-b border-blue-100">
        <div className="animate-fade-in grid grid-cols-2 gap-x-8 gap-y-1.5 text-xs">
          {fields.map(({ key, value }) => (
            <div key={key} className="flex gap-2">
              <span className="text-gray-400 w-20 shrink-0 font-medium">{key}</span>
              <span className="text-gray-700 font-mono break-all">{value}</span>
            </div>
          ))}
        </div>
      </td>
    </tr>
  );
}

export default function LogTable({ logs, loading, error, onTraceClick, showHighlights }) {
  const [expandedId, setExpandedId] = useState(null);

  if (error) {
    return (
      <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700 shadow-sm">
        {error}
      </div>
    );
  }

  if (loading && logs.length === 0) {
    return <p className="text-sm text-gray-400 py-8 text-center">Loading...</p>;
  }

  if (!loading && logs.length === 0) {
    return <p className="text-sm text-gray-400 py-8 text-center">No logs found.</p>;
  }

  function toggleRow(id) {
    setExpandedId((prev) => (prev === id ? null : id));
  }

  return (
    <div className="overflow-x-auto rounded-xl border border-gray-200 shadow-sm bg-white">
      <table className="w-full text-sm">
        <thead className="bg-gray-50 border-b border-gray-200 text-xs text-gray-500 uppercase tracking-wide">
          <tr>
            <th className="px-4 py-3 text-left w-44">Timestamp</th>
            <th className="px-4 py-3 text-left w-24">Level</th>
            <th className="px-4 py-3 text-left w-36">Service</th>
            <th className="px-4 py-3 text-left">Message</th>
            <th className="px-4 py-3 text-left w-36">Trace ID</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-100">
          {logs.map((log, i) => (
            <>
              <tr
                key={log.id}
                onClick={() => toggleRow(log.id)}
                className="hover:bg-blue-50/50 cursor-pointer transition-colors animate-fade-in"
                style={{ animationDelay: `${Math.min(i * 30, 300)}ms` }}
              >
                <td className="px-4 py-2.5 text-gray-400 whitespace-nowrap font-mono text-xs">
                  {log.timestamp ? new Date(log.timestamp).toLocaleString() : '—'}
                </td>
                <td className="px-4 py-2.5">
                  <LevelBadge level={log.level} />
                </td>
                <td className="px-4 py-2.5 text-gray-600 font-medium truncate max-w-xs">{log.service}</td>
                <td className="px-4 py-2.5 text-gray-800">
                  {showHighlights && log.messageHighlights?.length > 0 ? (
                    <span
                      dangerouslySetInnerHTML={{ __html: log.messageHighlights[0] }}
                      className="[&_em]:bg-yellow-100 [&_em]:not-italic [&_em]:font-semibold [&_em]:rounded [&_em]:px-0.5"
                    />
                  ) : log.message}
                </td>
                <td className="px-4 py-2.5 text-gray-400 font-mono text-xs truncate">
                  {log.traceId && onTraceClick ? (
                    <span
                      onClick={(e) => { e.stopPropagation(); onTraceClick(log.traceId); }}
                      className="hover:text-blue-500 hover:underline cursor-pointer transition-colors"
                      title="Search by this trace ID"
                    >
                      {log.traceId}
                    </span>
                  ) : log.traceId}
                </td>
              </tr>
              {expandedId === log.id && <DetailPanel key={`detail-${log.id}`} log={log} />}
            </>
          ))}
        </tbody>
      </table>
    </div>
  );
}
