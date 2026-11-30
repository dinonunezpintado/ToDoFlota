import { json } from '@sveltejs/kit';
import { probarConexion } from "../../lib/db";

export async function GET() {
    try {
        const resultado = await probarConexion();

        return json({
            conectado: true,
            mensaje: 'Conexion correcta con PostgreSQL',
            resultado
        });
    } catch (error) {
        console.error(error);

        return json({
            conectado: false,
            mensaje: 'Error al conectar con PostgreSQL'
        }, { status: 500 });
    }
}