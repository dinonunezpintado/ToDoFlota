import { fail } from '@sveltejs/kit';
import type { Actions, PageServerLoad } from './$types';
import { sql } from '../../lib/db';
import { createHash } from 'node:crypto';
import {
	CLOUDINARY_CLOUD_NAME,
	CLOUDINARY_API_KEY,
	CLOUDINARY_API_SECRET
} from '$app/env/private';

const MAX_TAMANO_IMAGEN = 5 * 1024 * 1024;
const TIPOS_IMAGEN_PERMITIDOS = ['image/jpeg', 'image/png', 'image/webp'];

async function subirImagenCloudinary(archivo: File): Promise<string | null> {
	if (!archivo || archivo.size === 0) return null;

	if (archivo.size > MAX_TAMANO_IMAGEN) {
		throw new Error('La imagen no puede superar los 5 MB.');
	}
	if (!TIPOS_IMAGEN_PERMITIDOS.includes(archivo.type)) {
		throw new Error('El formato debe ser JPG, PNG o WEBP.');
	}
	if (!CLOUDINARY_CLOUD_NAME || !CLOUDINARY_API_KEY || !CLOUDINARY_API_SECRET) {
		throw new Error('Falta configurar Cloudinary en las variables de entorno.');
	}

	const timestamp = Math.floor(Date.now() / 1000);
	const carpeta = 'todoflota/vehiculos';
	const parametros = `folder=${carpeta}&timestamp=${timestamp}`;
	const firma = createHash('sha1')
		.update(`${parametros}${CLOUDINARY_API_SECRET}`)
		.digest('hex');

	const formulario = new FormData();
	formulario.append('file', new Blob([await archivo.arrayBuffer()], { type: archivo.type }), archivo.name);
	formulario.append('api_key', CLOUDINARY_API_KEY);
	formulario.append('timestamp', String(timestamp));
	formulario.append('folder', carpeta);
	formulario.append('signature', firma);

	const respuesta = await fetch(
		`https://api.cloudinary.com/v1_1/${CLOUDINARY_CLOUD_NAME}/image/upload`,
		{ method: 'POST', body: formulario }
	);

	const resultado = await respuesta.json();
	if (!respuesta.ok || !resultado.secure_url) {
		throw new Error('Cloudinary no pudo guardar la imagen. Revisá la configuración e intentá nuevamente.');
	}

	return String(resultado.secure_url);
}

type Vehiculo = {
	id: number;
	padron: string;
	matricula: string;
	marca: string;
	modelo: string;
	anio: number;
	kilometraje: number;
	estado: string;
	imagen_url: string | null;
	seguro_vencimiento: string | null;
	patente_vencimiento: string | null;
};

export const load: PageServerLoad = async () => {
	const vehiculos = await sql`
		SELECT
			id,
			padron,
			matricula,
			marca,
			modelo,
			anio,
			kilometraje,
			estado,
			imagen_url,
			seguro_vencimiento,
			patente_vencimiento
		FROM vehiculos
		ORDER BY id DESC
	`;

	return { vehiculos: vehiculos as Vehiculo[] };
};

export const actions: Actions = {
	crear: async ({ request }) => {
		const datos = await request.formData();

		const padron = String(datos.get('padron') ?? '').trim();
		const matricula = String(datos.get('matricula') ?? '').trim();
		const marca = String(datos.get('marca') ?? '').trim();
		const modelo = String(datos.get('modelo') ?? '').trim();
		const anio = Number(datos.get('anio'));
		const kilometraje = Number(datos.get('kilometraje') ?? 0);
		let imagen_url: string | null = null;
		try {
			const archivo = datos.get('imagen');
			if (archivo instanceof File && archivo.size > 0) {
				imagen_url = await subirImagenCloudinary(archivo);
			}
		} catch (error) {
			return fail(400, { mensaje: error instanceof Error ? error.message : 'No se pudo subir la imagen.' });
		}
		const seguro_vencimiento = String(datos.get('seguro_vencimiento') ?? '').trim() || null;
		const patente_vencimiento = String(datos.get('patente_vencimiento') ?? '').trim() || null;

		if (
			!padron || !matricula || !marca || !modelo ||
			!Number.isInteger(anio) || anio < 1900 || anio > 2100
		) {
			return fail(400, { mensaje: 'Completá correctamente todos los campos obligatorios.' });
		}

		if (!Number.isInteger(kilometraje) || kilometraje < 0) {
			return fail(400, { mensaje: 'El kilometraje debe ser un número mayor o igual a cero.' });
		}

		const resultado = await sql`
			INSERT INTO vehiculos (
				padron, matricula, marca, modelo, anio, kilometraje,
				estado, imagen_url, seguro_vencimiento, patente_vencimiento
			)
			VALUES (
				${padron}, ${matricula}, ${marca}, ${modelo}, ${anio}, ${kilometraje},
				'Disponible', ${imagen_url}, ${seguro_vencimiento}, ${patente_vencimiento}
			)
			ON CONFLICT (padron) DO NOTHING
			RETURNING id
		`;

		if (resultado.length === 0) {
			return fail(400, { mensaje: 'Ya existe un vehículo registrado con ese padrón.' });
		}

		return { exito: true, mensaje: 'Vehículo registrado correctamente.' };
	},

	editar: async ({ request }) => {
		const datos = await request.formData();
		const id = Number(datos.get('id'));
		const padron = String(datos.get('padron') ?? '').trim();
		const matricula = String(datos.get('matricula') ?? '').trim();
		const marca = String(datos.get('marca') ?? '').trim();
		const modelo = String(datos.get('modelo') ?? '').trim();
		const anio = Number(datos.get('anio'));
		const kilometraje = Number(datos.get('kilometraje'));
		const estado = String(datos.get('estado') ?? 'Disponible');
		const imagenAnterior = String(datos.get('imagen_url_actual') ?? '').trim() || null;
		let imagen_url = imagenAnterior;
		try {
			const archivo = datos.get('imagen');
			if (archivo instanceof File && archivo.size > 0) {
				imagen_url = await subirImagenCloudinary(archivo);
			}
		} catch (error) {
			return fail(400, { mensaje: error instanceof Error ? error.message : 'No se pudo subir la imagen.' });
		}
		const seguro_vencimiento = String(datos.get('seguro_vencimiento') ?? '').trim() || null;
		const patente_vencimiento = String(datos.get('patente_vencimiento') ?? '').trim() || null;
		const estadosPermitidos = ['Disponible', 'En mantenimiento', 'Baja temporal', 'Baja definitiva'];

		if (
			!Number.isInteger(id) || id <= 0 || !padron || !matricula || !marca || !modelo ||
			!Number.isInteger(anio) || anio < 1900 || anio > 2100 ||
			!Number.isInteger(kilometraje) || kilometraje < 0 ||
			!estadosPermitidos.includes(estado)
		) {
			return fail(400, { mensaje: 'Revisá los datos ingresados. Hay campos inválidos.' });
		}

		const padronExistente = await sql`
			SELECT id FROM vehiculos WHERE padron = ${padron} AND id <> ${id} LIMIT 1
		`;

		if (padronExistente.length > 0) {
			return fail(400, { mensaje: 'Otro vehículo ya utiliza ese padrón.' });
		}

		const resultado = await sql`
			UPDATE vehiculos
			SET
				padron = ${padron},
				matricula = ${matricula},
				marca = ${marca},
				modelo = ${modelo},
				anio = ${anio},
				kilometraje = ${kilometraje},
				estado = ${estado},
				imagen_url = ${imagen_url},
				seguro_vencimiento = ${seguro_vencimiento},
				patente_vencimiento = ${patente_vencimiento}
			WHERE id = ${id}
			RETURNING id
		`;

		if (resultado.length === 0) {
			return fail(404, { mensaje: 'No se encontró el vehículo que intentás actualizar.' });
		}

		return { exito: true, mensaje: 'Vehículo actualizado correctamente.' };
	},

	eliminar: async ({ request }) => {
		const datos = await request.formData();
		const id = Number(datos.get('id'));

		if (!Number.isInteger(id) || id <= 0) {
			return fail(400, { mensaje: 'Identificador de vehículo inválido.' });
		}

		const resultado = await sql`
			DELETE FROM vehiculos WHERE id = ${id} RETURNING id
		`;

		if (resultado.length === 0) {
			return fail(404, { mensaje: 'No se encontró el vehículo que intentás eliminar.' });
		}

		return { exito: true, mensaje: 'Vehículo eliminado correctamente.' };
	}
};
