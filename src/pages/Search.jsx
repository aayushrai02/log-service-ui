import { useState, useEffect } from 'react';
import { searchLogs } from '../api';
import LogTable from '../components/LogTable';

const LEVELS    = ['', 'INFO', 'WARN', 'ERROR', 'DEBUG'];
const PAGE_SIZE = 20;
const EMPTY     = { keyword: '', level: '', service: '', traceId: '', from: '', to: '' };

const inputCls = 'w-full bg-white border border-gray-200 rounded-lg px-3 py-2 text-sm shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition';
const labelCls = 'block text-xs font-semibold text-gray-500 mb-1.5 uppercase tracking-wide';

export default function Search({ initialTraceId }) {
  const [form, setForm]         = useState(EMPTY);
  const [logs, setLogs]         = useState([]);
  const [loading, setLoading]   = useState(false);
  const [error, setError]       = useState(null);
  const [searched, setSearched] = useState(false);
  const [page, setPage]         = useState(0);
  const [totalCount, setTotal]  = useState(0);

  const totalPages = Math.ceil(totalCount / PAGE_SIZE);

  async function doSearch(formValues, pageNum) {
    setLoading(true);
    setError(null);
    setSearched(true);
    try {
      const payload = { ...formValues, page: pageNum, size: PAGE_SIZE };
      if (payload.from) payload.from = new Date(payload.from).toISOString();
      if (payload.to)   payload.to   = new Date(payload.to).toISOString();
      const data = await searchLogs(payload);
      setLogs(data.data ?? []);
      setTotal(data.total ?? 0);
    } catch (e) {
      setError(`Search failed: ${e.message}`);
      setLogs([]);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    if (!initialTraceId) return;
    const newForm = { ...EMPTY, traceId: initialTraceId };
    setForm(newForm);
    setPage(0);
    doSearch(newForm, 0);
  }, [initialTraceId]);

  function update(e) {
    setForm((f) => ({ ...f, [e.target.name]: e.target.value }));
  }

  function handleSubmit(e) {
    e.preventDefault();
    setPage(0);
    doSearch(form, 0);
  }

  function handlePageChange(newPage) {
    setPage(newPage);
    doSearch(form, newPage);
  }

  function handleReset() {
    setForm(EMPTY);
    setLogs([]);
    setSearched(false);
    setError(null);
    setPage(0);
    setTotal(0);
  }

  return (
    <div>
      <div className="mb-6">
        <h2 className="text-xl font-bold text-gray-900">Search Logs</h2>
        <p className="text-sm text-gray-500 mt-0.5">Full-text and filter search powered by Elasticsearch</p>
      </div>

      <form onSubmit={handleSubmit} className="bg-white rounded-xl border border-gray-200 shadow-sm p-5 mb-6 space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className={labelCls}>Keyword</label>
            <input name="keyword" value={form.keyword} onChange={update}
              placeholder="e.g. payment failed"
              className={inputCls} />
          </div>
          <div>
            <label className={labelCls}>Level</label>
            <select name="level" value={form.level} onChange={update}
              className={inputCls + ' bg-white'}>
              {LEVELS.map((l) => <option key={l} value={l}>{l || 'All levels'}</option>)}
            </select>
          </div>
          <div>
            <label className={labelCls}>Service</label>
            <input name="service" value={form.service} onChange={update}
              placeholder="e.g. payment-service"
              className={inputCls} />
          </div>
          <div>
            <label className={labelCls}>Trace ID</label>
            <input name="traceId" value={form.traceId} onChange={update}
              placeholder="e.g. trace-abc-123"
              className={inputCls + ' font-mono'} />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className={labelCls}>From</label>
              <input type="datetime-local" name="from" value={form.from} onChange={update} className={inputCls} />
            </div>
            <div>
              <label className={labelCls}>To</label>
              <input type="datetime-local" name="to" value={form.to} onChange={update} className={inputCls} />
            </div>
          </div>
        </div>

        <div className="flex gap-2 pt-1">
          <button type="submit" disabled={loading}
            className="px-5 py-2 bg-blue-600 hover:bg-blue-500 text-white text-sm font-medium rounded-lg shadow-sm transition-colors disabled:opacity-50">
            {loading ? 'Searching...' : 'Search'}
          </button>
          <button type="button" onClick={handleReset}
            className="px-5 py-2 bg-white border border-gray-200 hover:bg-gray-50 text-sm font-medium rounded-lg shadow-sm text-gray-700 transition-colors">
            Reset
          </button>
        </div>
      </form>

      {searched && (
        <div>
          <p className="text-xs font-medium text-gray-400 mb-3">
            {totalCount} result{totalCount !== 1 ? 's' : ''}
            {totalPages > 1 && ` — Page ${page + 1} of ${totalPages}`}
          </p>
          <LogTable logs={logs} loading={loading} error={error} showHighlights />

          {totalPages > 1 && (
            <div className="flex items-center gap-2 mt-4">
              <button onClick={() => handlePageChange(page - 1)} disabled={page === 0 || loading}
                className="px-4 py-1.5 text-sm bg-white border border-gray-200 rounded-lg hover:bg-gray-50 shadow-sm disabled:opacity-40 font-medium transition-colors">
                ← Prev
              </button>
              <span className="text-sm text-gray-500 font-medium px-2">{page + 1} / {totalPages}</span>
              <button onClick={() => handlePageChange(page + 1)} disabled={page >= totalPages - 1 || loading}
                className="px-4 py-1.5 text-sm bg-white border border-gray-200 rounded-lg hover:bg-gray-50 shadow-sm disabled:opacity-40 font-medium transition-colors">
                Next →
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
