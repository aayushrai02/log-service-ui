import { useState } from 'react';
import { ingestLog, bulkIngestLogs } from '../api';
import LevelBadge from '../components/LevelBadge';

const LEVELS = ['INFO', 'WARN', 'ERROR', 'DEBUG'];
const EMPTY  = { level: 'INFO', service: '', message: '', traceId: '' };

const inputCls = 'w-full bg-white border border-gray-200 rounded-lg px-3 py-2 text-sm shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition';
const labelCls = 'block text-xs font-semibold text-gray-500 mb-1.5 uppercase tracking-wide';

const BULK_SAMPLE = JSON.stringify([
  { level: 'ERROR', service: 'payment-service',      message: 'Payment failed for orderId=1021, timeout after 5000ms', traceId: crypto.randomUUID() },
  { level: 'WARN',  service: 'payment-service',      message: 'Retry attempt 2/3 for orderId=1021',                   traceId: crypto.randomUUID() },
  { level: 'INFO',  service: 'order-service',        message: 'Order 1021 placed by userId=884',                      traceId: crypto.randomUUID() },
  { level: 'ERROR', service: 'inventory-service',    message: 'Stock check failed: productId=55 not found',           traceId: crypto.randomUUID() },
  { level: 'DEBUG', service: 'auth-service',         message: 'Token validated for userId=884, expiry=3600s',         traceId: crypto.randomUUID() },
  { level: 'INFO',  service: 'auth-service',         message: 'User 884 logged in successfully',                      traceId: crypto.randomUUID() },
  { level: 'WARN',  service: 'order-service',        message: 'Order 1021 processing delayed — queue depth: 142',     traceId: crypto.randomUUID() },
  { level: 'ERROR', service: 'notification-service', message: 'Email delivery failed for userId=884: SMTP timeout',   traceId: crypto.randomUUID() },
  { level: 'INFO',  service: 'inventory-service',    message: 'Inventory sync completed: 320 items updated',          traceId: crypto.randomUUID() },
  { level: 'DEBUG', service: 'payment-service',      message: 'Webhook received from Stripe: event=charge.failed',    traceId: crypto.randomUUID() },
  { level: 'WARN',  service: 'auth-service',         message: 'Failed login attempt for userId=221 — IP: 10.0.0.42', traceId: crypto.randomUUID() },
  { level: 'ERROR', service: 'order-service',        message: 'Order 1034 failed: inventory reservation timed out',   traceId: crypto.randomUUID() },
  { level: 'INFO',  service: 'payment-service',      message: 'Payment of $149.99 confirmed for orderId=1034',        traceId: crypto.randomUUID() },
  { level: 'DEBUG', service: 'notification-service', message: 'Push notification queued for userId=301',              traceId: crypto.randomUUID() },
  { level: 'INFO',  service: 'order-service',        message: 'Order 1034 shipped via FedEx, trackingId=FX9921',      traceId: crypto.randomUUID() },
], null, 2);

export default function Ingest() {
  const [mode, setMode]                 = useState('single');
  const [form, setForm]                 = useState(EMPTY);
  const [singleStatus, setSingleStatus] = useState(null);
  const [submitting, setSubmitting]     = useState(false);
  const [bulkText, setBulkText]         = useState('');
  const [bulkStatus, setBulkStatus]     = useState(null);
  const [bulkLoading, setBulkLoading]   = useState(false);

  function update(e) { setForm((f) => ({ ...f, [e.target.name]: e.target.value })); }
  function generateTraceId() { setForm((f) => ({ ...f, traceId: crypto.randomUUID() })); }

  async function handleSingleSubmit(e) {
    e.preventDefault();
    setSubmitting(true);
    setSingleStatus(null);
    try {
      await ingestLog(form);
      setSingleStatus('success');
      setForm(EMPTY);
    } catch (err) {
      setSingleStatus({ type: 'error', message: err.message });
    } finally {
      setSubmitting(false);
    }
  }

  async function handleBulkSubmit(e) {
    e.preventDefault();
    setBulkStatus(null);
    let events;
    try {
      events = JSON.parse(bulkText);
    } catch {
      setBulkStatus({ type: 'error', message: 'Invalid JSON — must be an array of log event objects' });
      return;
    }
    if (!Array.isArray(events)) {
      setBulkStatus({ type: 'error', message: 'JSON must be an array [ ... ]' });
      return;
    }
    if (events.length > 100) {
      setBulkStatus({ type: 'error', message: `Too many events (${events.length}) — max is 100 per request` });
      return;
    }
    setBulkLoading(true);
    try {
      const result = await bulkIngestLogs(events);
      setBulkStatus({ type: 'success', accepted: result.accepted });
      setBulkText('');
    } catch (err) {
      setBulkStatus({ type: 'error', message: err.message });
    } finally {
      setBulkLoading(false);
    }
  }

  const liveCount = (() => {
    try { const a = JSON.parse(bulkText); return Array.isArray(a) ? `${a.length} event${a.length !== 1 ? 's' : ''} ready` : ''; }
    catch { return bulkText.trim() ? 'Invalid JSON' : ''; }
  })();

  return (
    <div className="max-w-2xl mx-auto">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-xl font-bold text-gray-900">Ingest Log Event</h2>
          <p className="text-sm text-gray-500 mt-0.5">Publishes to Kafka via POST /logs/ingest. Returns 202 immediately.</p>
        </div>
        {/* Single / Bulk toggle */}
        <div className="flex rounded-lg border border-gray-200 overflow-hidden shadow-sm text-sm">
          {['single', 'bulk'].map((m) => (
            <button key={m} onClick={() => setMode(m)}
              className={`px-5 py-2 capitalize font-medium transition-colors ${
                mode === m ? 'bg-gray-900 text-white' : 'bg-white text-gray-500 hover:bg-gray-50'
              }`}>
              {m}
            </button>
          ))}
        </div>
      </div>

      {/* ── Single mode ── */}
      {mode === 'single' && (
        <>
          <form onSubmit={handleSingleSubmit} className="bg-white rounded-xl border border-gray-200 shadow-sm p-5 space-y-4">
            <div>
              <label className={labelCls}>Level</label>
              <div className="flex gap-2 flex-wrap">
                {LEVELS.map((l) => (
                  <button key={l} type="button" onClick={() => setForm((f) => ({ ...f, level: l }))}
                    className={`px-3 py-1 rounded-lg border text-xs font-semibold transition-all ${
                      form.level === l ? 'ring-2 ring-offset-1 ring-blue-500 shadow-sm' : 'opacity-60 hover:opacity-90'
                    }`}>
                    <LevelBadge level={l} />
                  </button>
                ))}
              </div>
            </div>
            <div>
              <label className={labelCls}>Service <span className="text-red-400 normal-case font-normal">*</span></label>
              <input name="service" value={form.service} onChange={update} required
                placeholder="e.g. payment-service" className={inputCls} />
            </div>
            <div>
              <label className={labelCls}>Message <span className="text-red-400 normal-case font-normal">*</span></label>
              <textarea name="message" value={form.message} onChange={update} required rows={3}
                placeholder="e.g. Payment failed for orderId=9182"
                className={inputCls + ' resize-none'} />
            </div>
            <div>
              <label className={labelCls}>Trace ID</label>
              <div className="flex gap-2">
                <input name="traceId" value={form.traceId} onChange={update}
                  placeholder="e.g. trace-abc-123"
                  className={inputCls + ' font-mono flex-1'} />
                <button type="button" onClick={generateTraceId}
                  className="px-3 py-2 text-xs font-medium bg-gray-100 border border-gray-200 rounded-lg hover:bg-gray-200 text-gray-600 whitespace-nowrap shadow-sm transition-colors">
                  Generate
                </button>
              </div>
            </div>
            <button type="submit" disabled={submitting}
              className="w-full py-2.5 bg-blue-600 hover:bg-blue-500 text-white text-sm font-semibold rounded-lg shadow-sm transition-colors disabled:opacity-50">
              {submitting ? 'Sending...' : 'Ingest Log'}
            </button>
          </form>
          {singleStatus === 'success' && (
            <div className="mt-3 rounded-xl border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-700 font-medium shadow-sm">
              Accepted — event queued in Kafka.
            </div>
          )}
          {singleStatus?.type === 'error' && (
            <div className="mt-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 shadow-sm">
              Error: {singleStatus.message}
            </div>
          )}
        </>
      )}

      {/* ── Bulk mode ── */}
      {mode === 'bulk' && (
        <>
          <form onSubmit={handleBulkSubmit} className="bg-white rounded-xl border border-gray-200 shadow-sm p-5 space-y-4">
            <div className="flex items-center justify-between">
              <label className={labelCls}>
                JSON array of log events <span className="text-gray-400 normal-case font-normal">(max 100)</span>
              </label>
              <button type="button" onClick={() => setBulkText(BULK_SAMPLE)}
                className="text-xs font-medium text-blue-600 hover:text-blue-500 transition-colors">
                Load 15 sample events
              </button>
            </div>
            <textarea value={bulkText} onChange={(e) => setBulkText(e.target.value)} rows={16}
              placeholder={'[\n  { "level": "ERROR", "service": "my-service", "message": "Something failed", "traceId": "trace-1" },\n  ...\n]'}
              className={inputCls + ' font-mono text-xs resize-y'} />
            <div className="flex items-center justify-between">
              <span className={`text-xs font-medium ${liveCount === 'Invalid JSON' ? 'text-red-400' : 'text-gray-400'}`}>
                {liveCount}
              </span>
              <button type="submit" disabled={bulkLoading || !bulkText.trim()}
                className="px-6 py-2 bg-blue-600 hover:bg-blue-500 text-white text-sm font-semibold rounded-lg shadow-sm transition-colors disabled:opacity-50">
                {bulkLoading ? 'Sending...' : 'Ingest All'}
              </button>
            </div>
          </form>
          {bulkStatus?.type === 'success' && (
            <div className="mt-3 rounded-xl border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-700 font-medium shadow-sm">
              {bulkStatus.accepted} event{bulkStatus.accepted !== 1 ? 's' : ''} accepted — queued in Kafka.
            </div>
          )}
          {bulkStatus?.type === 'error' && (
            <div className="mt-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 shadow-sm">
              Error: {bulkStatus.message}
            </div>
          )}
        </>
      )}
    </div>
  );
}
