import { query } from '$lib/server/db.js';
import { fail } from '@sveltejs/kit';

export async function load() {
	const result = await query('SELECT * FROM tournaments ORDER BY created_at DESC');
	return { tournaments: result.rows };
}

export const actions = {
	create: async ({ request }) => {
		const form = await request.formData();
		const name = form.get('name')?.toString().trim();

		if (!name) {
			return fail(400, { message: 'Tournament name is required.' });
		}

		await query('INSERT INTO tournaments (name) VALUES ($1)', [name]);
		return { success: true };
	},

	delete: async ({ request }) => {
		const form = await request.formData();
		const id = form.get('id');
		await query('DELETE FROM tournaments WHERE id = $1', [id]);
		return { success: true };
	}
};
