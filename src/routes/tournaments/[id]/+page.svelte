<script>
	export let data;
	export let form;

	$: tournament = data.tournament;
	$: enteredPlayers = data.enteredPlayers;
	$: availablePlayers = data.availablePlayers;
	$: matches = data.matches;

	$: rounds = matches.reduce((acc, m) => {
		(acc[m.round] ||= []).push(m);
		return acc;
	}, {});

	$: podium = enteredPlayers.slice(0, 3);
	$: medals = ['🥇', '🥈', '🥉'];
</script>

<svelte:head>
	<title>{tournament.name} — Chess Tournament</title>
</svelte:head>

<a href="/tournaments">&larr; Back to tournaments</a>
<h1>{tournament.name}</h1>
<p class="status">Status: {tournament.status.replace('_', ' ')}</p>

{#if form?.message}
	<p class="error">{form.message}</p>
{/if}

<section class="card">
	<h2>Players in this tournament</h2>

	<form method="POST" action="?/addPlayer">
		<select name="playerId" required>
			<option value="" disabled selected>Choose a player to add...</option>
			{#each availablePlayers as p (p.id)}
				<option value={p.id}>{p.name}</option>
			{/each}
		</select>
		<button type="submit">Add to tournament</button>
	</form>

	{#if enteredPlayers.length === 0}
		<p>No players entered yet.</p>
	{:else}
		<table>
			<thead>
				<tr>
					<th>Player</th>
					<th>Rating</th>
					<th>Points</th>
					<th></th>
				</tr>
			</thead>
			<tbody>
				{#each enteredPlayers as p (p.id)}
					<tr>
						<td>{p.name}</td>
						<td>{p.rating}</td>
						<td>{p.points}</td>
						<td>
							<form method="POST" action="?/removePlayer" class="inline-form">
								<input type="hidden" name="playerId" value={p.id} />
								<button type="submit" class="link-button">Remove</button>
							</form>
						</td>
					</tr>
				{/each}
			</tbody>
		</table>
	{/if}
</section>

<section class="card">
	<h2>Matches</h2>
	<form method="POST" action="?/generateMatches">
		<button type="submit">Generate random matches for a new round</button>
	</form>

	{#each Object.entries(rounds) as [round, roundMatches]}
		<h3>Round {round}</h3>
		<ul class="match-list">
			{#each roundMatches as m (m.id)}
				<li>
					{#if m.result === 'bye'}
						{m.player1_name} — bye (automatic win)
					{:else}
						{m.player1_name} vs {m.player2_name}
						{#if m.status === 'completed'}
							— {m.result === 'stalemate' ? 'Draw' : `${m.winner_name} won by checkmate`}
						{:else}
							<a href={`/tournaments/${tournament.id}/match/${m.id}`}>Play this match</a>
						{/if}
					{/if}
				</li>
			{/each}
		</ul>
	{/each}
</section>

{#if podium.length > 0}
	<section class="card">
		<h2>Rankings</h2>
		<ol class="podium">
			{#each podium as p, i (p.id)}
				<li>{medals[i]} {p.name} — {p.points} points</li>
			{/each}
		</ol>
	</section>
{/if}

<style>
	.card {
		background: #fff;
		border: 1px solid #ddd;
		border-radius: 8px;
		padding: 1.25rem;
		margin-bottom: 1.5rem;
	}
	.status {
		color: #666;
	}
	form {
		display: flex;
		gap: 1rem;
		align-items: center;
		margin-bottom: 1rem;
	}
	select {
		padding: 0.4rem 0.5rem;
		border: 1px solid #ccc;
		border-radius: 4px;
	}
	button {
		padding: 0.5rem 1rem;
		border: none;
		border-radius: 4px;
		background: #2f5233;
		color: white;
		cursor: pointer;
	}
	table {
		width: 100%;
		border-collapse: collapse;
	}
	th, td {
		text-align: left;
		padding: 0.5rem;
		border-bottom: 1px solid #eee;
	}
	.inline-form {
		display: inline;
	}
	.link-button {
		background: none;
		border: none;
		color: #b3261e;
		text-decoration: underline;
		cursor: pointer;
		padding: 0;
	}
	.match-list {
		list-style: none;
		padding: 0;
	}
	.match-list li {
		padding: 0.4rem 0;
		border-bottom: 1px solid #eee;
	}
	.podium {
		font-size: 1.1rem;
		padding-left: 1.2rem;
	}
	.error {
		color: #b3261e;
	}
</style>
