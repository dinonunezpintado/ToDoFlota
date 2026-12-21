import { redirect } from '@sveltejs/kit';
import type { LayoutServerLoad } from './$types';

export const load: LayoutServerLoad = async ({ locals, url }) => {
 const rutasPublicas = ['/login', '/registro'];
 const esPublica = rutasPublicas.includes(url.pathname);
 if (!locals.usuario && !esPublica) redirect(303, '/login');
 if (locals.usuario && esPublica) redirect(303, '/');
 if (locals.usuario && url.pathname.startsWith('/admin') && locals.usuario.rol !== 'admin') redirect(303, '/');
 return { usuario: locals.usuario };
};
