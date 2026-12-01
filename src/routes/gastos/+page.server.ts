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

type Categoria = {
	id: number;
	nombre: string;
};

type Gasto = {
	id: number;
	vehiculo_id: number;
	categoria_id: number;
	fecha: string;
	descripcion: string;
	importe: number;
	padron: string;
	matricula: string;
	marca: string;
	modelo: string;
	categoria: string;
};

export const load: PageServerLoad = async () => {
	const vehiculos = await sql`
		SELECT id, padron, matricula, marca, modelo
		FROM vehiculos
		WHERE estado <> 'Baja definitiva'
		ORDER BY padron ASC
	`;

	const categorias = await sql`
		SELECT id, nombre
		FROM categorias_gastos
		ORDER BY nombre ASC
	`;

	const gastos = await sql`
		SELECT
			g.id,
			g.vehiculo_id,
			g.categoria_id,
			TO_CHAR(g.fecha, 'YYYY-MM-DD') AS fecha,
			g.descripcion,
			g.importe,
			v.padron,
			v.matricula,
			v.marca,
			v.modelo,
			c.nombre AS categoria
		FROM gastos g
		INNER JOIN vehiculos v ON v.id = g.vehiculo_id
		INNER JOIN categorias_gastos c ON c.id = g.categoria_id
		ORDER BY g.fecha DESC, g.id DESC
	`;

	const totalMes = await sql`
		SELECT COALESCE(SUM(importe), 0) AS total
		FROM gastos
		WHERE DATE_TRUNC('month', fecha) = DATE_TRUNC('month', CURRENT_DATE)
	`;

	return {
		vehiculos: vehiculos as Vehiculo[],
		categorias: categorias as Categoria[],
		gastos: gastos as Gasto[],
		totalMes: Number(totalMes[0]?.total ?? 0)
	};
};

async function validarDatos(datos: FormData) {
	const vehiculo_id = Number(datos.get('vehiculo_id'));
	const categoria_id = Number(datos.get('categoria_id'));
	const fecha = String(datos.get('fecha') ?? '').trim();
	const descripcion = String(datos.get('descripcion') ?? '').trim();
	const importe = Number(datos.get('importe'));

	if (!Number.isInteger(vehiculo_id) || vehiculo_id <= 0 ||
		!Number.isInteger(categoria_id) || categoria_id <= 0 ||
		!/^\d{4}-\d{2}-\d{2}$/.test(fecha) || !descripcion) {
		return { error: 'Completá correctamente el vehículo, la categoría, la fecha y la descripción.' };
	}

	if (!Number.isFinite(importe) || importe < 0) {
		return { error: 'El importe debe ser un número mayor o igual a cero.' };
	}

	const [vehiculo, categoria] = await Promise.all([
		sql`SELECT id FROM vehiculos WHERE id = ${vehiculo_id} LIMIT 1`,
		sql`SELECT id FROM categorias_gastos WHERE id = ${categoria_id} LIMIT 1`
	]);

	if (vehiculo.length === 0) return { error: 'El vehículo seleccionado no existe.' };
	if (categoria.length === 0) return { error: 'La categoría seleccionada no existe.' };

	return { vehiculo_id, categoria_id, fecha, descripcion, importe };
}

export const actions: Actions = {
	crear: async ({ request }) => {
		const datos = await request.formData();
		const validacion = await validarDatos(datos);
		if ('error' in validacion) return fail(400, { mensaje: validacion.error });

		await sql`
			INSERT INTO gastos (vehiculo_id, categoria_id, fecha, descripcion, importe)
			VALUES (${validacion.vehiculo_id}, ${validacion.categoria_id}, ${validacion.fecha}, ${validacion.descripcion}, ${validacion.importe})
		`;

		return { exito: true, mensaje: 'Gasto registrado correctamente.' };
	},

	editar: async ({ request }) => {
		const datos = await request.formData();
		const id = Number(datos.get('id'));
		if (!Number.isInteger(id) || id <= 0) return fail(400, { mensaje: 'Identificador de gasto inválido.' });

		const validacion = await validarDatos(datos);
		if ('error' in validacion) return fail(400, { mensaje: validacion.error });

		const resultado = await sql`
			UPDATE gastos
			SET vehiculo_id = ${validacion.vehiculo_id},
				categoria_id = ${validacion.categoria_id},
				fecha = ${validacion.fecha},
				descripcion = ${validacion.descripcion},
				importe = ${validacion.importe}
			WHERE id = ${id}
			RETURNING id
		`;

		if (resultado.length === 0) return fail(404, { mensaje: 'No se encontró el gasto que intentás actualizar.' });
		return { exito: true, mensaje: 'Gasto actualizado correctamente.' };
	},

	eliminar: async ({ request }) => {
		const datos = await request.formData();
		const id = Number(datos.get('id'));
		if (!Number.isInteger(id) || id <= 0) return fail(400, { mensaje: 'Identificador de gasto inválido.' });

		const resultado = await sql`DELETE FROM gastos WHERE id = ${id} RETURNING id`;
		if (resultado.length === 0) return fail(404, { mensaje: 'No se encontró el gasto que intentás eliminar.' });
		return { exito: true, mensaje: 'Gasto eliminado correctamente.' };
	}
};
