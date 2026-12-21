
import { redirect } from '@sveltejs/kit';
import type { Handle } from '@sveltejs/kit/hooks';
import { COOKIE_SESION, obtenerSesion } from './lib/server/auth';

export const handle: Handle = async ({ event, resolve }) => {
	event.locals.usuario = null;
	event.locals.sesionId = null;

	const token = event.cookies.get(COOKIE_SESION);

	if (token) {
		try {
			const sesion = await obtenerSesion(token);

			if (sesion) {
				event.locals.usuario = sesion.usuario;
				event.locals.sesionId = sesion.sesionId;
			} else {
				event.cookies.delete(COOKIE_SESION, { path: '/' });
			}
		} catch (error) {
			console.error('Error validando sesion:', error);
			event.cookies.delete(COOKIE_SESION, { path: '/' });
		}
	}

	const ruta = event.url.pathname;

	// Bloquear completamente el registro público.
	if (ruta === '/registro' || ruta.startsWith('/registro/')) {
		redirect(303, '/login');
	}

	// Únicamente el login es público.
	const rutasPublicas = ['/login'];

	if (!event.locals.usuario && !rutasPublicas.includes(ruta)) {
		redirect(303, '/login');
	}

	// Las rutas de administración son exclusivas de administradores.
	if (
		event.locals.usuario &&
		ruta.startsWith('/admin') &&
		event.locals.usuario.rol !== 'admin'
	) {
		redirect(303, '/');
	}

	return resolve(event);
};
