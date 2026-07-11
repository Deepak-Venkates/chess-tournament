<script>
	export let data;
	export let form; // whatever the last action returned (e.g. an error message)

	$: players = data.players;
</script>

<svelte:head>
	<title>Players — Chess Tournament</title>
</svelte:head>

<h1>Players</h1>

<section class="card">
	<h2>Add a player</h2>
	<form method="POST" action="?/create">
		<label>
			Name
			<input type="text" name="name" required />
		</label>
		<label>
			Email
			<input type="email" name="email" required />
		</label>
		<label>
			Rating
			<input type="number" name="rating" value="1200" min="0" />
		</label>
		<button type="submit">Add player</button>
	</form>
	{#if form?.message}
		<p class="error">{form.message}</p>
	{/if}
</section>

<section class="card">
	<h2>All players</h2>
	{#if players.length === 0}
		<p>No players yet — add one above.</p>
	{:else}
		<table>
			<thead>
				<tr>
					<th>Name</th>
					<th>Email</th>
					<th>Rating</th>
					<th></th>
				</tr>
			</thead>
			<tbody>
				{#each players as player (player.id)}
					<tr>
						<td>{player.name}</td>
						<td>{player.email}</td>
						<td>{player.rating}</td>
						<td class="actions">
							<a href={`/players/${player.id}/edit`}>Edit</a>
							<form method="POST" action="?/delete" class="inline-form">
								<input type="hidden" name="id" value={player.id} />
								<button type="submit" class="link-button">Delete</button>
							</form>
						</td>
					</tr>
				{/each}
			</tbody>
		</table>
	{/if}
</section>

<style>
	.card {
		background: #fff;
		border: 1px solid #ddd;
		border-radius: 8px;
		padding: 1.25rem;
		margin-bottom: 1.5rem;
	}
	form {
		display: flex;
		flex-wrap: wrap;
		gap: 1rem;
		align-items: end;
	}
	label {
		display: flex;
		flex-direction: column;
		font-size: 0.9rem;
		gap: 0.25rem;
	}
	input {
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
	.actions {
		display: flex;
		gap: 0.75rem;
	}
	.inline-form {
		display: inline;
	}
	.link-button {
		background: none;
		border: none;
		color: #b3261e;
		padding: 0;
		text-decoration: underline;
		cursor: pointer;
	}
	.error {
		color: #b3261e;
		margin-top: 0.75rem;
	}
</style>
