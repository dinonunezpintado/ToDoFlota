import { fail, redirect } from '@sveltejs/kit';
import type { Actions } from './$types';
import { sql } from '../../lib/db';
import { COOKIE_SESION, crearSesion, opcionesCookie, verificarContrasena } from '../../lib/server/auth';

export const actions: Actions = {
 default: async ({ request, cookies }) => {
  const datos = await request.formData();
  const email = String(datos.get('email') ?? '').trim().toLowerCase();
  const contrasena = String(datos.get('contrasena') ?? '');
  if (!email || !contrasena) return fail(400, { mensaje: 'Ingresá email y contraseña.' });
  const filas = await sql`SELECT id, contrasena_hash FROM usuarios WHERE email = ${email} AND activo = TRUE LIMIT 1` as { id: number; contrasena_hash: string }[];
  if (!filas.length || !(await verificarContrasena(contrasena, filas[0].contrasena_hash))) return fail(400, { mensaje: 'Email o contraseña incorrectos.' });
  const sesion = await crearSesion(Number(filas[0].id));
  cookies.set(COOKIE_SESION, sesion.token, opcionesCookie(sesion.vence));
  redirect(303, '/');
 }
};
