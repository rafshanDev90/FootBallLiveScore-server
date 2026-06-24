# FootBallLiveScore

Real-time football live score application. Track FIFA World Cup matches with live updates, standings, team stats, and match events — all in real time.

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React + Vite |
| Backend | Node.js + Express |
| Database | MongoDB + Mongoose |
| Cache | Redis |
| Queue | BullMQ |
| Real-time | Socket.io |
| Data Source | API-Football (RapidAPI) |

## Architecture Overview

The server follows a strict five-layer pattern:

```
Route → Controller → Service → Repository → Model
                           ↓
                     External API (API-Football)
                           ↓
                     BullMQ Workers
                           ↓
                     Redis Cache
```

Each layer has a single responsibility. Errors propagate to a global handler — no `try/catch` in business logic.

## Project Structure

```
server/
├── src/
│   ├── config/          Environment configuration
│   ├── errors/          Custom error classes
│   ├── middleware/       Express middleware
│   ├── models/          Mongoose schemas
│   ├── repositories/    Database access layer
│   ├── services/        Business logic
│   ├── controllers/     Request handlers
│   ├── routes/          API route definitions
│   ├── queues/          BullMQ job definitions
│   ├── clients/         External API clients
│   └── utils/           Helpers
├── index.js             Entry point
└── package.json
```

## Quick Start

### Prerequisites

- Node.js 18+
- MongoDB (running)
- Redis (running)
- API-Football API key ([get one here](https://www.api-football.com/))

### Setup

```bash
# Clone the repo
git clone <repo-url>
cd FootBallLiveScore

# Install server dependencies
cd server && npm install

# Configure environment
cp .env.example .env
# Edit .env with your API-Football key and connection strings

# Start the server
npm run dev
```

### Environment Variables

| Variable | Default | Description |
|----------|---------|-------------|
| `PORT` | 3001 | Server port |
| `MONGODB_URI` | `mongodb://localhost:27017/football-live-score` | MongoDB connection |
| `REDIS_HOST` | localhost | Redis host |
| `REDIS_PORT` | 6379 | Redis port |
| `API_FOOTBALL_KEY` | — | RapidAPI key |
| `CORS_ORIGIN` | http://localhost:5173 | Allowed frontend origin |

## API

Base URL: `http://localhost:3001/api/v1`

All endpoints return a consistent JSON envelope:

```json
{
  "success": true,
  "data": { ... }
}
```

See [docs/api.md](docs/api.md) for the full API reference.

## Design Rules

- Zero `try/catch` — all errors handled by global middleware
- Single failure never crashes the app — graceful degradation at every layer
- Redis failure → falls through to database
- External API failure → serves stale cache
- Input validation on every endpoint (Zod)
- Rate limiting, CORS, security headers enforced globally

See [.antigravity/rule.md](.antigravity/rule.md) for the complete design rules.

## Phases

| Phase | Description |
|-------|-------------|
| 1 | Server foundation — config, error handling, security, health check |
| 2 | Data layer — MongoDB models and repositories |
| 3 | External API integration — API-Football client, sync jobs |
| 4 | API endpoints — match, league, team, player routes |
| 5 | Real-time layer — Socket.io live updates |
| 6-8 | Client application and deployment |

## License

ISC
