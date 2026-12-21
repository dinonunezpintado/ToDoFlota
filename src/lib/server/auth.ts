import { createHash, randomBytes, scrypt as scryptCallback, timingSafeEqual } from 'node:crypto';
import { promisify } from 'node:util';
import { sql } from '../db';
const scrypt = promisify(scryptCallback);
const DURACION_SESION_MS = 1000 * 60 * 60 * 24 * 7;
export const COOKIE_SESION = 'todoflota_sesion';

export type UsuarioSesion = { id: number; nombre: string; email: string; rol: 'admin' | 'usuario' };

export async function crearHashContrasena(contrasena: string): Promise<string> {
 const sal = randomBytes(16).toString('hex');
 const derivada = (await scrypt(contrasena, sal, 64)) as Buffer;
 return `${sal}:${derivada.toString('hex')}`;
}

export async function verificarContrasena(contrasena: string, hash: string): Promise<boolean> {
 const [sal, clave] = hash.split(':');
 if (!sal || !clave) return false;
 const derivada = (await scrypt(contrasena, sal, 64)) as Buffer;
 const esperada = Buffer.from(clave, 'hex');
 return esperada.length === derivada.length && timingSafeEqual(esperada, derivada);
}

export function hashToken(token: string): string {
 return createHash('sha256').update(token).digest('hex');
}

export async function crearSesion(usuarioId: number) {
 const token = randomBytes(32).toString('hex');
 const tokenHash = hashToken(token);
 const vence = new Date(Date.now() + DURACION_SESION_MS);
 await sql`INSERT INTO sesiones (usuario_id, token_hash, expira_en) VALUES (${usuarioId}, ${tokenHash}, ${vence.toISOString()})`;
 return { token, vence };
}

export async function obtenerSesion(token: string): Promise<{ usuario: UsuarioSesion; sesionId: number } | null> {
 const tokenHash = hashToken(token);
 const filas = await sql`
  SELECT s.id AS sesion_id, u.id, u.nombre, u.email, u.rol
  FROM sesiones s INNER JOIN usuarios u ON u.id = s.usuario_id
  WHERE s.token_hash = ${tokenHash} AND s.expira_en > NOW() AND u.activo = TRUE
  LIMIT 1
 `;
 if (!filas.length) return null;
 const f = filas[0] as { sesion_id: number; id: number; nombre: string; email: string; rol: 'admin' | 'usuario' };
 return { usuario: { id: Number(f.id), nombre: f.nombre, email: f.email, rol: f.rol }, sesionId: Number(f.sesion_id) };
}

export async function eliminarSesion(token: string) {
 await sql`DELETE FROM sesiones WHERE token_hash = ${hashToken(token)}`;
}

export const opcionesCookie = (vence?: Date) => ({
 path: '/', httpOnly: true, secure: process.env.NODE_ENV === 'production', sameSite: 'lax' as const,
 ...(vence ? { expires: vence } : { maxAge: 0 })
});
