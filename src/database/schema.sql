
CREATE TABLE players (
    id         SERIAL PRIMARY KEY,
    name       VARCHAR(100) NOT NULL,
    email      VARCHAR(150) UNIQUE NOT NULL,
    rating     INTEGER NOT NULL DEFAULT 1200,
    created_at TIMESTAMP NOT NULL DEFAULT NOW()
);

CREATE TABLE tournaments (
    id         SERIAL PRIMARY KEY,
    name       VARCHAR(150) NOT NULL,
    status     VARCHAR(20) NOT NULL DEFAULT 'pending'
               CHECK (status IN ('pending', 'in_progress', 'completed')),
    created_at TIMESTAMP NOT NULL DEFAULT NOW()
);

CREATE TABLE tournament_players (
    tournament_id INTEGER NOT NULL REFERENCES tournaments(id) ON DELETE CASCADE,
    player_id     INTEGER NOT NULL REFERENCES players(id) ON DELETE CASCADE,
    points        NUMERIC(4, 1) NOT NULL DEFAULT 0,
    PRIMARY KEY (tournament_id, player_id)
);


CREATE TABLE matches (
    id            SERIAL PRIMARY KEY,
    tournament_id INTEGER NOT NULL REFERENCES tournaments(id) ON DELETE CASCADE,
    round         INTEGER NOT NULL DEFAULT 1,
    player1_id    INTEGER REFERENCES players(id),
    player2_id    INTEGER REFERENCES players(id), 
    winner_id     INTEGER REFERENCES players(id),
    result        VARCHAR(20) NOT NULL DEFAULT 'pending'
                  CHECK (result IN ('pending', 'checkmate', 'stalemate', 'draw', 'bye')),
    status        VARCHAR(20) NOT NULL DEFAULT 'pending'
                  CHECK (status IN ('pending', 'in_progress', 'completed')),
    board_state   JSONB NOT NULL DEFAULT '{}'::jsonb, 
    created_at    TIMESTAMP NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_matches_tournament ON matches(tournament_id);
CREATE INDEX idx_tournament_players_tournament ON tournament_players(tournament_id);
