<script>

	export let matchId;
	export let tournamentId;
	export let board; 
	export let turn;
	export let status; 
	export let whiteName;
	export let blackName;

	let selected = null;
	let legalTargets = []; 
	let errorMessage = '';
	let submitting = false;

	const PIECE_SYMBOLS = {
		wp: '♙', wn: '♘', wb: '♗', wr: '♖', wq: '♕', wk: '♔',
		bp: '♟', bn: '♞', bb: '♝', br: '♜', bq: '♛', bk: '♚'
	};

	function pieceColor(piece) {
		return piece ? piece[0] : null;
	}

	async function selectSquare(r, c) {
		if (status !== 'in_progress' || submitting) return;
		const piece = board[r][c];
		if (!selected) {
			if (piece && pieceColor(piece) === turn) {
				selected = { r, c };
				legalTargets = await fetchLegalMoves(r, c);
			}
			return;
		}

		if (selected.r === r && selected.c === c) {
			selected = null;
			legalTargets = [];
			return;
		}
		const isTarget = legalTargets.some((t) => t.r === r && t.c === c);
		if (isTarget) {
			await submitMove(selected, { r, c });
			selected = null;
			legalTargets = [];
			return;
		}
		if (piece && pieceColor(piece) === turn) {
			selected = { r, c };
			legalTargets = await fetchLegalMoves(r, c);
		} else {
			selected = null;
			legalTargets = [];
		}
	}

	async function fetchLegalMoves(r, c) {
		const res = await fetch(
			`/tournaments/${tournamentId}/match/${matchId}?r=${r}&c=${c}`
		);
		if (!res.ok) return [];
		const data = await res.json();
		return data.legalMoves;
	}

	async function submitMove(from, to) {
		submitting = true;
		errorMessage = '';
		try {
			const res = await fetch(`/tournaments/${tournamentId}/match/${matchId}`, {
				method: 'POST',
				headers: { 'Content-Type': 'application/json' },
				body: JSON.stringify({ from, to })
			});
			const data = await res.json();
			if (!res.ok) {
				errorMessage = data.message || 'That move was rejected.';
				return;
			}
			board = data.board;
			turn = data.turn;
			status = data.status;
		} finally {
			submitting = false;
		}
	}

	function isLegalTarget(r, c) {
		return legalTargets.some((t) => t.r === r && t.c === c);
	}
</script>

<div class="board-wrapper">
	<div class="player-label" class:active={turn === 'b' && status === 'in_progress'}>
		{blackName} (Black)
	</div>

	<div class="board">
		{#each board as row, r}
			{#each row as piece, c}
				<button
					type="button"
					class="square"
					class:light={(r + c) % 2 === 0}
					class:dark={(r + c) % 2 === 1}
					class:selected={selected && selected.r === r && selected.c === c}
					class:target={isLegalTarget(r, c)}
					on:click={() => selectSquare(r, c)}
				>
					{#if piece}
						<span class="piece" class:white-piece={piece[0] === 'w'}>
							{PIECE_SYMBOLS[piece]}
						</span>
					{/if}
				</button>
			{/each}
		{/each}
	</div>

	<div class="player-label" class:active={turn === 'w' && status === 'in_progress'}>
		{whiteName} (White)
	</div>

	{#if errorMessage}
		<p class="error">{errorMessage}</p>
	{/if}

	{#if status === 'checkmate'}
		<p class="result">Checkmate — {turn === 'w' ? blackName : whiteName} wins.</p>
	{:else if status === 'stalemate'}
		<p class="result">Stalemate — the game is a draw.</p>
	{/if}
</div>

<style>
	.board-wrapper {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 0.5rem;
	}

	.player-label {
		font-weight: 600;
		padding: 0.25rem 0.75rem;
		border-radius: 6px;
		color: #4a4a4a;
	}

	.player-label.active {
		background: #2f5233;
		color: #f4f1ea;
	}

	.board {
		display: grid;
		grid-template-columns: repeat(8, 56px);
		grid-template-rows: repeat(8, 56px);
		border: 4px solid #2f2f2f;
	}

	.square {
		width: 56px;
		height: 56px;
		border: none;
		display: flex;
		align-items: center;
		justify-content: center;
		font-size: 2rem;
		cursor: pointer;
		padding: 0;
		position: relative;
	}

	.light {
		background-color: #eae0c8;
	}

	.dark {
		background-color: #6c8b5b;
	}

	.selected {
		outline: 3px solid #d97757;
		outline-offset: -3px;
	}

	.target::after {
		content: '';
		position: absolute;
		width: 16px;
		height: 16px;
		border-radius: 50%;
		background: rgba(217, 119, 87, 0.65);
	}

	.piece {
		color: #262019;
		line-height: 1;
	}

	.white-piece {
		color: #f7f4ee;
		text-shadow: 0 0 2px #000, 0 0 1px #000;
	}

	.error {
		color: #b3261e;
		font-weight: 600;
	}

	.result {
		font-size: 1.1rem;
		font-weight: 700;
	}
</style>
