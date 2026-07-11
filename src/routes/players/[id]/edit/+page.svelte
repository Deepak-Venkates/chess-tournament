<script>
	export let data;
	export let form;

	$: player = data.player;
</script>

<svelte:head>
	<title>Edit {player.name} — Chess Tournament</title>
</svelte:head>

<a href="/players">&larr; Back to players</a>
<h1>Edit player</h1>

<form method="POST" action="?/update">
	<label>
		Name
		<input type="text" name="name" value={player.name} required />
	</label>
	<label>
		Email
		<input type="email" name="email" value={player.email} required />
	</label>
	<label>
		Rating
		<input type="number" name="rating" value={player.rating} min="0" />
	</label>
	<button type="submit">Save changes</button>
</form>

{#if form?.message}
	<p class="error">{form.message}</p>
{/if}

<style>
	form {
		display: flex;
		flex-direction: column;
		gap: 1rem;
		max-width: 320px;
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
		width: fit-content;
	}
	.error {
		color: #b3261e;
	}
</style>
