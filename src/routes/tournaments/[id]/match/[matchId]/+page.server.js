import { error } from '@sveltejs/kit';
import { query } from '$lib/server/db.js';

export async function load({ params }) {
	const { id, matchId } = params;

	const result = await query(
		`SELECT m.*,
		        p1.name AS player1_name,
		        p2.name AS player2_name
		 FROM matches m
		 LEFT JOIN players p1 ON p1.id = m.player1_id
		 LEFT JOIN players p2 ON p2.id = m.player2_id
		 WHERE m.id = $1 AND m.tournament_id = $2`,
		[matchId, id]
	);

	if (result.rows.length === 0) {
		throw error(404, 'Match not found');
	}

	return { match: result.rows[0], tournamentId: id };
}
