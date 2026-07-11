<script>
	export let data;

	import ChessBoard from '$lib/components/ChessBoard.svelte';

	$: match = data.match;
	$: state = match.board_state;
</script>

<svelte:head>
	<title>Match #{match.id} — Chess Tournament</title>
</svelte:head>

<a href={`/tournaments/${data.tournamentId}`}>&larr; Back to tournament</a>

<h1>Round {match.round}: {match.player1_name} vs {match.player2_name}</h1>

<ChessBoard
	matchId={match.id}
	tournamentId={data.tournamentId}
	board={state.board}
	turn={state.turn}
	status={state.status}
	whiteName={match.player1_name}
	blackName={match.player2_name}
/>
