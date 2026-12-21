import { error, fail } from '@sveltejs/kit';
import type { Actions, PageServerLoad } from './$types';
import { sql } from '../../../lib/db';
import { crearHashContrasena } from '../../../lib/server/auth';

export const load: PageServerLoad = async ({ locals }) => {
 if (locals.usuario?.rol !== 'admin') error(403, 'Acceso exclusivo para administradores.');
 const usuarios = await sql`SELECT id, nombre, email, rol, activo, TO_CHAR(fecha_registro, 'DD/MM/YYYY') AS fecha_registro FROM usuarios ORDER BY id`;
 return { usuarios };
};

export const actions: Actions = {
 crear: async ({ request, locals }) => {
  if (locals.usuario?.rol !== 'admin') error(403, 'Acceso exclusivo para administradores.');
  const f = await request.formData(); const nombre = String(f.get('nombre') ?? '').trim(); const email = String(f.get('email') ?? '').trim().toLowerCase(); const password = String(f.get('contrasena') ?? ''); const rol = String(f.get('rol') ?? 'usuario');
  if (nombre.length < 2 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || password.length < 8 || !['admin','usuario'].includes(rol)) return fail(400, { mensaje: 'Revisá nombre, email, rol y contraseña (mínimo 8 caracteres).' });
  const hash = await crearHashContrasena(password);
  const r = await sql`INSERT INTO usuarios (nombre,email,contrasena_hash,rol) VALUES (${nombre},${email},${hash},${rol}) ON CONFLICT (email) DO NOTHING RETURNING id`;
  if (!r.length) return fail(400, { mensaje: 'Ya existe un usuario con ese email.' });
  return { exito: true, mensaje: 'Usuario creado correctamente.' };
 },
 estado: async ({ request, locals }) => {
  if (locals.usuario?.rol !== 'admin') error(403, 'Acceso exclusivo para administradores.');
  const f = await request.formData(); const id = Number(f.get('id')); const activo = String(f.get('activo')) === 'true';
  if (!Number.isInteger(id) || id <= 0 || id === locals.usuario?.id) return fail(400, { mensaje: 'No podés modificar tu propia cuenta desde esta pantalla.' });
  await sql`UPDATE usuarios SET activo = ${activo} WHERE id = ${id}`;
  if (!activo) await sql`DELETE FROM sesiones WHERE usuario_id = ${id}`;
  return { exito: true, mensaje: 'Estado del usuario actualizado.' };
 },
 rol: async ({ request, locals }) => {
  if (locals.usuario?.rol !== 'admin') error(403, 'Acceso exclusivo para administradores.');
  const f = await request.formData(); const id = Number(f.get('id')); const rol = String(f.get('rol'));
  if (!Number.isInteger(id) || id <= 0 || id === locals.usuario?.id || !['admin','usuario'].includes(rol)) return fail(400, { mensaje: 'No podés modificar tu propio rol.' });
  await sql`UPDATE usuarios SET rol = ${rol} WHERE id = ${id}`;
  return { exito: true, mensaje: 'Rol actualizado.' };
 }
};
