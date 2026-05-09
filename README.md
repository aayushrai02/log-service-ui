# Tracely

A React + Tailwind frontend for the [log-service](../log-service) backend. Provides three views: a live log stream that auto-refreshes every 5 seconds, a search interface with keyword, level, service, and time-range filters, and an ingest form to publish test log events directly to the Kafka pipeline. Features a live stats bar (total, errors, warnings, distinct services), expandable log rows, and animated transitions.

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Framework | React 18 |
| Build Tool | Vite 4 |
| Styling | Tailwind CSS 3 |
| HTTP | Native `fetch` (no extra library) |

## Prerequisites

- Node.js 18+
- The **log-service** backend running on `http://localhost:8080` — see [`../log-service`](../log-service) for setup instructions

> **CORS:** The backend must allow requests from `http://localhost:5173`. Add `@CrossOrigin(origins = "http://localhost:5173")` to `LogEventController.java` if you see CORS errors in the browser console.

## How to Run

```bash
# 1. Navigate to the project
cd log-service-ui

# 2. Install dependencies
npm install

# 3. Start the dev server
npm run dev
```


Open [http://localhost:5173](http://localhost:5173) in your browser.

> Make sure the log-service backend is already running on port 8080 before opening the UI.

## Views

### Log Stream
Fetches the last 100 log events from `GET /logs` and auto-refreshes every 5 seconds. Log levels are color-coded: `ERROR` (red), `WARN` (yellow), `INFO` (blue), `DEBUG` (gray). A manual refresh button is also available.

### Search
Queries `GET /logs/search` with any combination of:
- **Keyword** — full-text search on the message field
- **Level** — dropdown filter: `INFO`, `WARN`, `ERROR`, `DEBUG`
- **Service** — exact match by service name
- **From / To** — datetime range pickers (converted to ISO 8601 on submit)

### Ingest
Submits a log event to `POST /logs/ingest`. Fields: level (toggle buttons), service, message, and an optional trace ID. Returns a success banner on `202 Accepted`.

## Project Structure

```
log-service-ui/
├── src/
│   ├── api.js                   # All fetch calls to localhost:8080
│   ├── App.jsx                  # Tab navigation shell (Stream / Search / Ingest)
│   ├── index.css                # Tailwind directives
│   ├── main.jsx                 # React root
│   ├── components/
│   │   ├── LevelBadge.jsx       # Color-coded level pill (ERROR/WARN/INFO/DEBUG)
│   │   └── LogTable.jsx         # Reusable log results table
│   └── pages/
│       ├── LogStream.jsx        # Live log stream with auto-refresh
│       ├── Search.jsx           # Search form + results
│       └── Ingest.jsx           # Log event publish form
├── tailwind.config.js
├── vite.config.js
└── package.json
```
