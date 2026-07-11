import { json } from '@sveltejs/kit';
import { query } from '$lib/server/db.js';
import { getLegalMoves, applyMove } from '$lib/chess/engine.js';

async function loadMatchState(matchId) {
	const result = await query('SELECT * FROM matches WHERE id = $1', [matchId]);
	if (result.rows.length === 0) return null;
	const match = result.rows[0];
	return { match, state: match.board_state };
}

export async function GET({ params, url }) {
	const { matchId } = params;
	const r = Number(url.searchParams.get('r'));
	const c = Number(url.searchParams.get('c'));

	const loaded = await loadMatchState(matchId);
	if (!loaded) return json({ message: 'Match not found' }, { status: 404 });

	const legalMoves = getLegalMoves(loaded.state, r, c);
	return json({ legalMoves });
}

export async function POST({ params, request }) {
	const { matchId, id: tournamentId } = params;
	const { from, to } = await request.json();

	const loaded = await loadMatchState(matchId);
	if (!loaded) return json({ message: 'Match not found' }, { status: 404 });
	const { match, state } = loaded;

	if (match.status === 'completed') {
		return json({ message: 'This match has already finished.' }, { status: 400 });
	}

	let nextState;
	try {
		nextState = applyMove(state, from, to);
	} catch (err) {
		return json({ message: err.message }, { status: 400 });
	}

	const isOver = nextState.status !== 'in_progress';
	const newDbStatus = isOver ? 'completed' : 'in_progress';
	const winnerColor = nextState.status === 'checkmate' ? (nextState.turn === 'w' ? 'b' : 'w') : null;
	const winnerId =
		winnerColor === 'w' ? match.player1_id : winnerColor === 'b' ? match.player2_id : null;

	await query(
		`UPDATE matches
		 SET board_state = $1, status = $2, result = $3, winner_id = $4
		 WHERE id = $5`,
		[
			JSON.stringify(nextState),
			newDbStatus,
			nextState.status === 'in_progress' ? 'pending' : nextState.status,
			winnerId,
			matchId
		]
	);

	if (isOver) {
		if (nextState.status === 'checkmate') {
			await query(
				`UPDATE tournament_players SET points = points + 1
				 WHERE tournament_id = $1 AND player_id = $2`,
				[tournamentId, winnerId]
			);
		} else if (nextState.status === 'stalemate') {
			await query(
				`UPDATE tournament_players SET points = points + 0.5
				 WHERE tournament_id = $1 AND player_id = ANY($2::int[])`,
				[tournamentId, [match.player1_id, match.player2_id]]
			);
		}
	}

	return json({
		board: nextState.board,
		turn: nextState.turn,
		status: nextState.status
	});
}
