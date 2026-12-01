import type { PageServerLoad } from './$types';
import { sql } from '../lib/db';

type IndicadoresDashboard = {
	vehiculosRegistrados: number;
	vehiculosDisponibles: number;
	mantenimientos: number;
	gastos: number;
};

export const load: PageServerLoad = async () => {
	const resultado = await sql`
		SELECT
			(SELECT COUNT(*)::int FROM vehiculos) AS vehiculos_registrados,
			(
				SELECT COUNT(*)::int
				FROM vehiculos
				WHERE LOWER(TRIM(estado)) = LOWER('Disponible')
			) AS vehiculos_disponibles,
			(SELECT COUNT(*)::int FROM mantenimientos) AS mantenimientos,
			(
				SELECT COALESCE(SUM(importe), 0)::numeric
				FROM gastos
				WHERE fecha >= DATE_TRUNC('month', CURRENT_DATE)
				  AND fecha < DATE_TRUNC('month', CURRENT_DATE) + INTERVAL '1 month'
			) AS gastos
	`;

	const fila = resultado[0] as {
		vehiculos_registrados: number | string;
		vehiculos_disponibles: number | string;
		mantenimientos: number | string;
		gastos: number | string;
	} | undefined;

	const indicadores: IndicadoresDashboard = {
		vehiculosRegistrados: Number(fila?.vehiculos_registrados ?? 0),
		vehiculosDisponibles: Number(fila?.vehiculos_disponibles ?? 0),
		mantenimientos: Number(fila?.mantenimientos ?? 0),
		gastos: Number(fila?.gastos ?? 0)
	};

	return { indicadores };
};
