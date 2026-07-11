import pg from 'pg';
import { env } from '$env/dynamic/private';

const { Pool } = pg;

export const pool = new Pool({
	host: env.PGHOST,
	port: Number(env.PGPORT) || 5432,
	database: env.PGDATABASE,
	user: env.PGUSER,
	password: env.PGPASSWORD
});

export async function query(text, params = []) {
	return pool.query(text, params);
}
