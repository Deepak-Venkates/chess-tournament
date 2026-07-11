import { query } from '$lib/server/db.js';
import { error, fail, redirect } from '@sveltejs/kit';

export async function load({ params }) {
	const result = await query('SELECT * FROM players WHERE id = $1', [params.id]);
	if (result.rows.length === 0) throw error(404, 'Player not found');
	return { player: result.rows[0] };
}

export const actions = {
	update: async ({ request, params }) => {
		const form = await request.formData();
		const name = form.get('name')?.toString().trim();
		const email = form.get('email')?.toString().trim();
		const rating = Number(form.get('rating')) || 1200;

		if (!name || !email) {
			return fail(400, { message: 'Name and email are required.' });
		}

		await query('UPDATE players SET name = $1, email = $2, rating = $3 WHERE id = $4', [
			name,
			email,
			rating,
			params.id
		]);

		throw redirect(303, '/players');
	}
};
