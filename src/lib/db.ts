
import { neon } from '@neondatabase/serverless';
import { DATABASE_URL } from '$app/env/private';

if (!DATABASE_URL) {
    throw new Error('No se encontro DATABASE_URL en el archivo .env');
}

export const sql = neon(DATABASE_URL);

export async function probarConexion() {
    const resultado = await sql`SELECT NOW() AS fecha, current_database() AS base`;
    return resultado[0];
}