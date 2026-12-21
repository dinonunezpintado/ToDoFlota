import { redirect } from '@sveltejs/kit';
import type { Actions } from './$types';
import { COOKIE_SESION, eliminarSesion, opcionesCookie } from '../../lib/server/auth';

export const actions: Actions = {
 salir: async ({ cookies }) => {
  const token = cookies.get(COOKIE_SESION);
  if (token) await eliminarSesion(token);
  cookies.delete(COOKIE_SESION, opcionesCookie());
  redirect(303, '/login');
 }
};
