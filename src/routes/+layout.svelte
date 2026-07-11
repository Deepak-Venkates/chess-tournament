<nav>
	<a href="/">Chess Tournament</a>
	<a href="/players">Players</a>
	<a href="/tournaments">Tournaments</a>
</nav>

<main>
	<slot />
</main>

<style>
	:global(body) {
		margin: 0;
		font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
		background: #f4f1ea;
		color: #262019;
	}
	nav {
		display: flex;
		gap: 1.5rem;
		padding: 1rem 2rem;
		background: #262019;
	}
	nav a {
		color: #f4f1ea;
		text-decoration: none;
		font-weight: 600;
	}
	nav a:hover {
		text-decoration: underline;
	}
	main {
		max-width: 800px;
		margin: 0 auto;
		padding: 2rem;
	}
	:global(a) {
		color: #2f5233;
	}
</style>
