declare global {
	namespace App {
		interface Locals {
			usuario: { id: number; nombre: string; email: string; rol: 'admin' | 'usuario' } | null;
			sesionId: number | null;
		}
	}
}
export {};
