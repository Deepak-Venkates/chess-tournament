import { query } from '$lib/server/db.js';
import { fail } from '@sveltejs/kit';

export async function load() {
	const result = await query('SELECT * FROM players ORDER BY name ASC');
	return { players: result.rows };
}

export const actions = {
	create: async ({ request }) => {
		const form = await request.formData();
		const name = form.get('name')?.toString().trim();
		const email = form.get('email')?.toString().trim();
		const rating = Number(form.get('rating')) || 1200;

		if (!name || !email) {
			return fail(400, { message: 'Name and email are required.' });
		}

		try {
			await query(
				'INSERT INTO players (name, email, rating) VALUES ($1, $2, $3)',
				[name, email, rating]
			);
		} catch (err) {
			if (err.code === '23505') {
				return fail(400, { message: 'A player with that email already exists.' });
			}
			throw err;
		}

		return { success: true };
	},

	delete: async ({ request }) => {
		const form = await request.formData();
		const id = form.get('id');
		await query('DELETE FROM players WHERE id = $1', [id]);
		return { success: true };
	}
};
