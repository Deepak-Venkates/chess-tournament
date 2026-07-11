# Chess Tournament Manager

A SvelteKit + PostgreSQL app: manage players, run tournaments, randomly
pair players each round, and settle every match by actually playing chess
(with full legal-move checking, check, and checkmate).

## 1. Create the database

Open pgAdmin (or `psql`) and create a database called `chess_tournament`:

```sql
CREATE DATABASE chess_tournament;
```

Then run the schema against it. Using psql:

```
psql -U postgres -d chess_tournament -f src/database/schema.sql
```

(Or open `src/database/schema.sql` in pgAdmin's Query Tool, connected to
the `chess_tournament` database, and click Execute.)

## 2. Configure your credentials

Copy `.env.example` to `.env` and fill in your real PostgreSQL password:

```
copy .env.example .env
```

Then edit `.env` in VS Code.

## 3. Install dependencies

```
npm install
```

## 4. Run the app

```
npm run dev
```

Open the URL it prints (usually http://localhost:5173).

## How it works

- **Players** (`/players`) — plain CRUD backed by the `players` table.
- **Tournaments** (`/tournaments`) — create a tournament, then open it to
  add players from your player pool.
- Inside a tournament, click **"Generate random matches for a new round"**.
  This randomly pairs the entered players (Fisher-Yates shuffle) — an odd
  player out gets an automatic bye win for that round.
- Each pairing creates a real chess game. Click **"Play this match"** to
  open the board and play it out — legal moves are enforced server-side,
  and the game ends in checkmate (winner gets 1 point) or stalemate (both
  players get 0.5 points).
- **Rankings** show automatically on the tournament page once players have
  points, with 🥇🥈🥉 for the top 3.
