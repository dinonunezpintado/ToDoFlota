import { fail } from '@sveltejs/kit';
import type { Actions, PageServerLoad } from './$types';
import { sql } from '../../lib/db';

type Vehiculo = {
	id: number;
	padron: string;
	matricula: string;
	marca: string;
	modelo: string;
};

type Mantenimiento = {
	id: number;
	vehiculo_id: number;
	fecha: string;
	descripcion: string;
	kilometraje: number;
	costo: number;
	padron: string;
	matricula: string;
	marca: string;
	modelo: string;
};

export const load: PageServerLoad = async () => {
	const vehiculos = await sql`
		SELECT id, padron, matricula, marca, modelo
		FROM vehiculos
		WHERE estado <> 'Baja definitiva'
		ORDER BY padron ASC
	`;

	const mantenimientos = await sql`
		SELECT
			m.id,
			m.vehiculo_id,
			TO_CHAR(m.fecha, 'YYYY-MM-DD') AS fecha,
			m.descripcion,
			m.kilometraje,
			m.costo,
			v.padron,
			v.matricula,
			v.marca,
			v.modelo
		FROM mantenimientos m
		INNER JOIN vehiculos v ON v.id = m.vehiculo_id
		ORDER BY m.fecha DESC, m.id DESC
	`;

	return {
		vehiculos: vehiculos as Vehiculo[],
		mantenimientos: mantenimientos as Mantenimiento[]
	};
};

async function validarDatos(datos: FormData) {
	const vehiculo_id = Number(datos.get('vehiculo_id'));
	const fecha = String(datos.get('fecha') ?? '').trim();
	const descripcion = String(datos.get('descripcion') ?? '').trim();
	const kilometraje = Number(datos.get('kilometraje'));
	const costo = Number(datos.get('costo'));

	if (!Number.isInteger(vehiculo_id) || vehiculo_id <= 0 || !/^\d{4}-\d{2}-\d{2}$/.test(fecha) || !descripcion) {
		return { error: 'Completá correctamente el vehículo, la fecha y la descripción.' };
	}

	if (!Number.isInteger(kilometraje) || kilometraje < 0) {
		return { error: 'El kilometraje debe ser un número mayor o igual a cero.' };
	}

	if (!Number.isFinite(costo) || costo < 0) {
		return { error: 'El costo debe ser un importe mayor o igual a cero.' };
	}

	const vehiculo = await sql`SELECT id FROM vehiculos WHERE id = ${vehiculo_id} LIMIT 1`;
	if (vehiculo.length === 0) return { error: 'El vehículo seleccionado no existe.' };

	return { vehiculo_id, fecha, descripcion, kilometraje, costo };
}

export const actions: Actions = {
	crear: async ({ request }) => {
		const datos = await request.formData();
		const validacion = await validarDatos(datos);
		if ('error' in validacion) return fail(400, { mensaje: validacion.error });

		await sql`
			INSERT INTO mantenimientos (vehiculo_id, fecha, descripcion, kilometraje, costo)
			VALUES (${validacion.vehiculo_id}, ${validacion.fecha}, ${validacion.descripcion}, ${validacion.kilometraje}, ${validacion.costo})
		`;

		return { exito: true, mensaje: 'Mantenimiento registrado correctamente.' };
	},

	editar: async ({ request }) => {
		const datos = await request.formData();
		const id = Number(datos.get('id'));
		if (!Number.isInteger(id) || id <= 0) return fail(400, { mensaje: 'Identificador de mantenimiento inválido.' });

		const validacion = await validarDatos(datos);
		if ('error' in validacion) return fail(400, { mensaje: validacion.error });

		const resultado = await sql`
			UPDATE mantenimientos
			SET vehiculo_id = ${validacion.vehiculo_id},
				fecha = ${validacion.fecha},
				descripcion = ${validacion.descripcion},
				kilometraje = ${validacion.kilometraje},
				costo = ${validacion.costo}
			WHERE id = ${id}
			RETURNING id
		`;

		if (resultado.length === 0) return fail(404, { mensaje: 'No se encontró el mantenimiento que intentás actualizar.' });
		return { exito: true, mensaje: 'Mantenimiento actualizado correctamente.' };
	},

	eliminar: async ({ request }) => {
		const datos = await request.formData();
		const id = Number(datos.get('id'));
		if (!Number.isInteger(id) || id <= 0) return fail(400, { mensaje: 'Identificador de mantenimiento inválido.' });

		const resultado = await sql`DELETE FROM mantenimientos WHERE id = ${id} RETURNING id`;
		if (resultado.length === 0) return fail(404, { mensaje: 'No se encontró el mantenimiento que intentás eliminar.' });
		return { exito: true, mensaje: 'Mantenimiento eliminado correctamente.' };
	}
};
