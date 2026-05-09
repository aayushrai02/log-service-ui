import { useState, useCallback } from 'react';
import LogStream from './pages/LogStream';
import Search from './pages/Search';
import Ingest from './pages/Ingest';

const TABS = [
  { id: 'stream', label: 'Log Stream' },
  { id: 'search', label: 'Search' },
  { id: 'ingest', label: 'Ingest' },
];

function StatPill({ label, value, color }) {
  return (
    <div className="flex items-center gap-2 px-5 py-3">
      <span className={`text-lg font-bold tabular-nums ${color}`}>{value}</span>
      <span className="text-xs text-gray-400 font-medium">{label}</span>
    </div>
  );
}

// Terminal window icon
function TerminalIcon() {
  return (
    <svg className="w-4 h-4 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M8 9l3 3-3 3m5 0h3M5 20h14a2 2 0 002-2V6a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
    </svg>
  );
}

export default function App() {
  const [tab, setTab]                   = useState('stream');
  const [activeTab, setActiveTab]       = useState('stream');
  const [stats, setStats]               = useState({ total: 0, errors: 0, warns: 0, services: 0 });
  const [selectedTraceId, setSelectedTraceId] = useState(null);

  function switchTab(id) {
    setActiveTab(null);
    setTimeout(() => {
      setTab(id);
      setActiveTab(id);
    }, 80);
  }

  function handleTraceClick(traceId) {
    setSelectedTraceId(traceId);
    switchTab('search');
  }

  const handleStatsUpdate = useCallback((s) => setStats(s), []);

  return (
    <div className="min-h-screen bg-gray-100 text-gray-900">

      {/* ── Header ── */}
      <header className="bg-gray-900 px-6 py-3 flex items-center justify-between shadow-lg">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-blue-600 flex items-center justify-center shadow-md shadow-blue-900/40">
            <TerminalIcon />
          </div>
          <div>
            <h1 className="text-sm font-semibold text-white leading-none tracking-wide">Tracely</h1>
            <p className="text-xs text-gray-500 mt-0.5">localhost:8080</p>
          </div>
        </div>

        <nav className="flex gap-1 bg-gray-800 rounded-lg p-1">
          {TABS.map((t) => (
            <button
              key={t.id}
              onClick={() => switchTab(t.id)}
              className={`px-4 py-1.5 text-sm rounded-md font-medium transition-all duration-150 ${
                tab === t.id
                  ? 'bg-white text-gray-900 shadow-sm'
                  : 'text-gray-400 hover:text-white'
              }`}
            >
              {t.label}
            </button>
          ))}
        </nav>
      </header>

      {/* ── Stats bar ── */}
      <div className="bg-gray-800 px-2 flex items-center divide-x divide-gray-700 border-b border-gray-700">
        <StatPill label="Total"    value={stats.total}    color="text-white"         />
        <StatPill label="Errors"   value={stats.errors}   color="text-red-400"       />
        <StatPill label="Warnings" value={stats.warns}    color="text-yellow-400"    />
        <StatPill label="Services" value={stats.services} color="text-blue-400"      />
      </div>

      {/* ── Main content ── */}
      <main className="px-6 py-8 max-w-6xl mx-auto">
        <div
          key={tab}
          className={`transition-opacity duration-200 ${activeTab === tab ? 'opacity-100 animate-fade-in' : 'opacity-0'}`}
        >
          {tab === 'stream' && <LogStream onStatsUpdate={handleStatsUpdate} onTraceClick={handleTraceClick} />}
          {tab === 'search' && <Search initialTraceId={selectedTraceId} />}
          {tab === 'ingest' && <Ingest />}
        </div>
      </main>
    </div>
  );
}
