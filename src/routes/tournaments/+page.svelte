<script>
	export let data;
	export let form;

	$: tournaments = data.tournaments;

	const statusLabel = {
		pending: 'Not started',
		in_progress: 'In progress',
		completed: 'Completed'
	};
</script>

<svelte:head>
	<title>Tournaments — Chess Tournament</title>
</svelte:head>

<h1>Tournaments</h1>

<section class="card">
	<h2>Create a tournament</h2>
	<form method="POST" action="?/create">
		<label>
			Name
			<input type="text" name="name" required />
		</label>
		<button type="submit">Create</button>
	</form>
	{#if form?.message}
		<p class="error">{form.message}</p>
	{/if}
</section>

<section class="card">
	<h2>All tournaments</h2>
	{#if tournaments.length === 0}
		<p>No tournaments yet — create one above.</p>
	{:else}
		<ul class="tournament-list">
			{#each tournaments as t (t.id)}
				<li>
					<a href={`/tournaments/${t.id}`}>{t.name}</a>
					<span class="status">{statusLabel[t.status]}</span>
					<form method="POST" action="?/delete" class="inline-form">
						<input type="hidden" name="id" value={t.id} />
						<button type="submit" class="link-button">Delete</button>
					</form>
				</li>
			{/each}
		</ul>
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
		gap: 1rem;
		align-items: end;
	}
	label {
		display: flex;
		flex-direction: column;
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
	.tournament-list {
		list-style: none;
		padding: 0;
		display: flex;
		flex-direction: column;
		gap: 0.5rem;
	}
	.tournament-list li {
		display: flex;
		align-items: center;
		gap: 1rem;
		padding: 0.5rem 0;
		border-bottom: 1px solid #eee;
	}
	.status {
		color: #666;
		font-size: 0.85rem;
	}
	.inline-form {
		margin-left: auto;
	}
	.link-button {
		background: none;
		border: none;
		color: #b3261e;
		text-decoration: underline;
		cursor: pointer;
		padding: 0;
	}
	.error {
		color: #b3261e;
	}
</style>
