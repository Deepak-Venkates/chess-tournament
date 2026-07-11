import { query } from '$lib/server/db.js';
import { error, fail } from '@sveltejs/kit';
import { createInitialState } from '$lib/chess/engine.js';

export async function load({ params }) {
	const tournamentId = params.id;

	const tournamentResult = await query('SELECT * FROM tournaments WHERE id = $1', [
		tournamentId
	]);
	if (tournamentResult.rows.length === 0) throw error(404, 'Tournament not found');

	const enteredResult = await query(
		`SELECT p.id, p.name, p.rating, tp.points
		 FROM tournament_players tp
		 JOIN players p ON p.id = tp.player_id
		 WHERE tp.tournament_id = $1
		 ORDER BY tp.points DESC, p.name ASC`,
		[tournamentId]
	);

	const availableResult = await query(
		`SELECT p.id, p.name
		 FROM players p
		 WHERE p.id NOT IN (
		   SELECT player_id FROM tournament_players WHERE tournament_id = $1
		 )
		 ORDER BY p.name ASC`,
		[tournamentId]
	);

	const matchesResult = await query(
		`SELECT m.*, p1.name AS player1_name, p2.name AS player2_name, w.name AS winner_name
		 FROM matches m
		 LEFT JOIN players p1 ON p1.id = m.player1_id
		 LEFT JOIN players p2 ON p2.id = m.player2_id
		 LEFT JOIN players w ON w.id = m.winner_id
		 WHERE m.tournament_id = $1
		 ORDER BY m.round ASC, m.id ASC`,
		[tournamentId]
	);

	return {
		tournament: tournamentResult.rows[0],
		enteredPlayers: enteredResult.rows,
		availablePlayers: availableResult.rows,
		matches: matchesResult.rows
	};
}

export const actions = {
	addPlayer: async ({ request, params }) => {
		const form = await request.formData();
		const playerId = form.get('playerId');
		if (!playerId) return fail(400, { message: 'Select a player first.' });

		await query(
			'INSERT INTO tournament_players (tournament_id, player_id) VALUES ($1, $2) ON CONFLICT DO NOTHING',
			[params.id, playerId]
		);
		return { success: true };
	},

	removePlayer: async ({ request, params }) => {
		const form = await request.formData();
		const playerId = form.get('playerId');
		await query(
			'DELETE FROM tournament_players WHERE tournament_id = $1 AND player_id = $2',
			[params.id, playerId]
		);
		return { success: true };
	},

	generateMatches: async ({ params }) => {
		const tournamentId = params.id;

		const enteredResult = await query(
			'SELECT player_id FROM tournament_players WHERE tournament_id = $1',
			[tournamentId]
		);
		const playerIds = enteredResult.rows.map((r) => r.player_id);

		if (playerIds.length < 2) {
			return fail(400, { message: 'Add at least 2 players before generating matches.' });
		}

		const shuffled = [...playerIds];
		for (let i = shuffled.length - 1; i > 0; i--) {
			const j = Math.floor(Math.random() * (i + 1));
			[shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
		}

		const roundResult = await query(
			'SELECT COALESCE(MAX(round), 0) AS max_round FROM matches WHERE tournament_id = $1',
			[tournamentId]
		);
		const round = roundResult.rows[0].max_round + 1;

		for (let i = 0; i < shuffled.length; i += 2) {
			const player1 = shuffled[i];
			const player2 = shuffled[i + 1];

			if (player2 === undefined) {
				await query(
					`INSERT INTO matches (tournament_id, round, player1_id, player2_id, winner_id, result, status, board_state)
					 VALUES ($1, $2, $3, NULL, $3, 'bye', 'completed', '{}'::jsonb)`,
					[tournamentId, round, player1]
				);
				await query(
					'UPDATE tournament_players SET points = points + 1 WHERE tournament_id = $1 AND player_id = $2',
					[tournamentId, player1]
				);
				continue;
			}

			await query(
				`INSERT INTO matches (tournament_id, round, player1_id, player2_id, status, board_state)
				 VALUES ($1, $2, $3, $4, 'in_progress', $5)`,
				[tournamentId, round, player1, player2, JSON.stringify(createInitialState())]
			);
		}

		await query("UPDATE tournaments SET status = 'in_progress' WHERE id = $1", [
			tournamentId
		]);

		return { success: true };
	}
};
