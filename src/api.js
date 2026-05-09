const BASE = 'http://localhost:8080';

export async function fetchRecentLogs() {
  const res = await fetch(`${BASE}/logs`);
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return res.json();
}

export async function searchLogs({ keyword, level, service, traceId, from, to, page = 0, size = 20 }) {
  const params = new URLSearchParams();
  if (keyword)  params.set('keyword', keyword);
  if (level)    params.set('level', level);
  if (service)  params.set('service', service);
  if (traceId)  params.set('traceId', traceId);
  if (from)     params.set('from', from);
  if (to)       params.set('to', to);
  params.set('page', page);
  params.set('size', size);
  const res = await fetch(`${BASE}/logs/search?${params}`);
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return res.json();
}

export async function ingestLog(payload) {
  const res = await fetch(`${BASE}/logs/ingest`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return res;
}

export async function bulkIngestLogs(events) {
  const res = await fetch(`${BASE}/logs/ingest/bulk`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ events }),
  });
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error(body.message ?? `HTTP ${res.status}`);
  }
  return res.json(); // { accepted: N }
}
