
const BACK_ROW = ['r', 'n', 'b', 'q', 'k', 'b', 'n', 'r'];

export function createInitialState() {
	const board = Array.from({ length: 8 }, () => Array(8).fill(null));

	for (let c = 0; c < 8; c++) {
		board[0][c] = 'b' + BACK_ROW[c];
		board[1][c] = 'bp';
		board[6][c] = 'wp';
		board[7][c] = 'w' + BACK_ROW[c];
	}

	return {
		board,
		turn: 'w',
		history: [],
		status: 'in_progress'
	};
}

function inBounds(r, c) {
	return r >= 0 && r < 8 && c >= 0 && c < 8;
}

function pieceColor(piece) {
	return piece ? piece[0] : null;
}

function pieceType(piece) {
	return piece ? piece[1] : null;
}

function opponent(color) {
	return color === 'w' ? 'b' : 'w';
}

function getPseudoLegalMoves(board, r, c) {
	const piece = board[r][c];
	if (!piece) return [];
	const color = pieceColor(piece);
	const type = pieceType(piece);
	const moves = [];

	const addIfOpenOrCapture = (nr, nc) => {
		if (!inBounds(nr, nc)) return false;
		const target = board[nr][nc];
		if (!target) {
			moves.push({ r: nr, c: nc });
			return true;
		}
		if (pieceColor(target) !== color) {
			moves.push({ r: nr, c: nc });
		}
		return false;
	};

	const slide = (directions) => {
		for (const [dr, dc] of directions) {
			let nr = r + dr;
			let nc = c + dc;
			while (addIfOpenOrCapture(nr, nc)) {
				nr += dr;
				nc += dc;
			}
		}
	};

	if (type === 'p') {
		const dir = color === 'w' ? -1 : 1;
		const startRow = color === 'w' ? 6 : 1;
		if (inBounds(r + dir, c) && !board[r + dir][c]) {
			moves.push({ r: r + dir, c });
			if (r === startRow && !board[r + 2 * dir][c]) {
				moves.push({ r: r + 2 * dir, c });
			}
		}
		for (const dc of [-1, 1]) {
			const nr = r + dir;
			const nc = c + dc;
			if (inBounds(nr, nc) && board[nr][nc] && pieceColor(board[nr][nc]) !== color) {
				moves.push({ r: nr, c: nc });
			}
		}
	} else if (type === 'n') {
		const jumps = [
			[-2, -1], [-2, 1], [-1, -2], [-1, 2],
			[1, -2], [1, 2], [2, -1], [2, 1]
		];
		for (const [dr, dc] of jumps) {
			const nr = r + dr, nc = c + dc;
			if (inBounds(nr, nc) && pieceColor(board[nr][nc]) !== color) {
				moves.push({ r: nr, c: nc });
			}
		}
	} else if (type === 'b') {
		slide([[-1, -1], [-1, 1], [1, -1], [1, 1]]);
	} else if (type === 'r') {
		slide([[-1, 0], [1, 0], [0, -1], [0, 1]]);
	} else if (type === 'q') {
		slide([[-1, -1], [-1, 1], [1, -1], [1, 1], [-1, 0], [1, 0], [0, -1], [0, 1]]);
	} else if (type === 'k') {
		for (let dr = -1; dr <= 1; dr++) {
			for (let dc = -1; dc <= 1; dc++) {
				if (dr === 0 && dc === 0) continue;
				const nr = r + dr, nc = c + dc;
				if (inBounds(nr, nc) && pieceColor(board[nr][nc]) !== color) {
					moves.push({ r: nr, c: nc });
				}
			}
		}
	}
	return moves;
}

function findKing(board, color) {
	for (let r = 0; r < 8; r++) {
		for (let c = 0; c < 8; c++) {
			if (board[r][c] === color + 'k') return { r, c };
		}
	}
	return null; 
}

function isSquareAttacked(board, r, c, byColor) {
	for (let pr = 0; pr < 8; pr++) {
		for (let pc = 0; pc < 8; pc++) {
			const piece = board[pr][pc];
			if (piece && pieceColor(piece) === byColor) {
				const moves = getPseudoLegalMoves(board, pr, pc);
				if (moves.some((m) => m.r === r && m.c === c)) return true;
			}
		}
	}
	return false;
}

function isInCheck(board, color) {
	const king = findKing(board, color);
	if (!king) return false;
	return isSquareAttacked(board, king.r, king.c, opponent(color));
}

function cloneBoard(board) {
	return board.map((row) => row.slice());
}

function simulateMove(board, from, to) {
	const next = cloneBoard(board);
	let piece = next[from.r][from.c];
	if (pieceType(piece) === 'p' && (to.r === 0 || to.r === 7)) {
		piece = pieceColor(piece) + 'q';
	}
	next[to.r][to.c] = piece;
	next[from.r][from.c] = null;
	return next;
}

export function getLegalMoves(state, r, c) {
	const piece = state.board[r][c];
	if (!piece) return [];
	const color = pieceColor(piece);
	if (color !== state.turn) return []; 

	const pseudo = getPseudoLegalMoves(state.board, r, c);
	return pseudo.filter((move) => {
		const nextBoard = simulateMove(state.board, { r, c }, move);
		return !isInCheck(nextBoard, color);
	});
}

function getAllLegalMoves(state, color) {
	const all = [];
	for (let r = 0; r < 8; r++) {
		for (let c = 0; c < 8; c++) {
			const piece = state.board[r][c];
			if (piece && pieceColor(piece) === color) {
				const moves = getLegalMoves({ ...state, turn: color }, r, c);
				for (const m of moves) all.push({ from: { r, c }, to: m });
			}
		}
	}
	return all;
}

export function applyMove(state, from, to) {
	const legal = getLegalMoves(state, from.r, from.c);
	const isLegal = legal.some((m) => m.r === to.r && m.c === to.c);
	if (!isLegal) {
		throw new Error('Illegal move');
	}

	const movingPiece = state.board[from.r][from.c];
	const capturedPiece = state.board[to.r][to.c];
	const nextBoard = simulateMove(state.board, from, to);
	const nextTurn = opponent(state.turn);

	const nextState = {
		board: nextBoard,
		turn: nextTurn,
		history: [
			...state.history,
			{ from, to, piece: movingPiece, captured: capturedPiece || null }
		],
		status: 'in_progress'
	};

	const inCheck = isInCheck(nextBoard, nextTurn);
	const hasMoves = getAllLegalMoves(nextState, nextTurn).length > 0;

	if (!hasMoves) {
		nextState.status = inCheck ? 'checkmate' : 'stalemate';
	}

	return nextState;
}

export function isCheck(state) {
	return isInCheck(state.board, state.turn);
}
