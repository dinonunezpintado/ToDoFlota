<script lang="ts">
	import { enhance } from '$app/forms';
	import type { PageProps } from './$types';

	let { data, form }: PageProps = $props();
	let busqueda = $state('');
	let mostrarFormulario = $state(false);
	let mantenimientoEditar = $state<(typeof data.mantenimientos)[number] | null>(null);

	let mantenimientos = $derived(data.mantenimientos);
	let mantenimientosFiltrados = $derived(
		mantenimientos.filter((m) =>
			[m.padron, m.matricula, m.marca, m.modelo, m.descripcion].some((valor) =>
				valor.toLowerCase().includes(busqueda.toLowerCase())
			)
		)
	);
	let costoTotal = $derived(mantenimientos.reduce((total, m) => total + Number(m.costo), 0));
	let kilometrajePromedio = $derived(
		mantenimientos.length
			? Math.round(mantenimientos.reduce((total, m) => total + Number(m.kilometraje), 0) / mantenimientos.length)
			: 0
	);

	const formatoMoneda = (valor: number) =>
		valor.toLocaleString('es-UY', { style: 'currency', currency: 'UYU', maximumFractionDigits: 2 });
	const formatoFecha = (valor: string) => {
		const [anio, mes, dia] = valor.split('-');
		return `${dia}/${mes}/${anio}`;
	};
</script>

<section class="space-y-6">
	<div class="flex flex-wrap items-center justify-between gap-4">
		<div>
			<p class="text-xs font-semibold tracking-widest text-cyan-200">ADMINISTRACIÓN</p>
			<h1 class="mt-1 text-3xl font-bold">Gestión de mantenimientos</h1>
			<p class="mt-2 text-sm text-white/65">Registrá y consultá los mantenimientos de cada vehículo.</p>
		</div>
		<button type="button" onclick={() => (mostrarFormulario = true)} disabled={data.vehiculos.length === 0}
			class="rounded-xl bg-white px-5 py-3 text-sm font-semibold text-indigo-800 shadow-lg transition hover:-translate-y-0.5 hover:bg-cyan-50 disabled:cursor-not-allowed disabled:opacity-50">
			+ Registrar mantenimiento
		</button>
	</div>

	{#if form?.mensaje}
		<div class={`rounded-xl border px-4 py-3 text-sm ${form.exito ? 'border-emerald-300/30 bg-emerald-400/15 text-emerald-100' : 'border-red-300/30 bg-red-400/15 text-red-100'}`}>
			{form.mensaje}
		</div>
	{/if}

	<div class="grid grid-cols-1 gap-4 sm:grid-cols-3">
		<div class="rounded-2xl border border-white/20 bg-white/10 p-5 shadow-lg backdrop-blur-xl">
			<p class="text-sm text-white/65">Mantenimientos registrados</p>
			<p class="mt-2 text-3xl font-bold">{mantenimientos.length}</p>
		</div>
		<div class="rounded-2xl border border-white/20 bg-white/10 p-5 shadow-lg backdrop-blur-xl">
			<p class="text-sm text-white/65">Costo acumulado</p>
			<p class="mt-2 text-2xl font-bold text-emerald-300">{formatoMoneda(costoTotal)}</p>
		</div>
		<div class="rounded-2xl border border-white/20 bg-white/10 p-5 shadow-lg backdrop-blur-xl">
			<p class="text-sm text-white/65">Kilometraje promedio registrado</p>
			<p class="mt-2 text-3xl font-bold text-cyan-200">{kilometrajePromedio.toLocaleString('es-UY')} km</p>
		</div>
	</div>

	<div class="rounded-2xl border border-white/20 bg-white/10 p-5 shadow-xl backdrop-blur-xl">
		<div class="mb-5 flex flex-wrap items-center justify-between gap-3">
			<div>
				<h2 class="text-lg font-semibold">Historial de mantenimientos</h2>
				<p class="mt-1 text-xs text-white/55">Mostrando {mantenimientosFiltrados.length} de {mantenimientos.length} registros</p>
			</div>
			<input bind:value={busqueda} type="search" placeholder="Buscar por vehículo o descripción..."
				class="w-full rounded-xl border border-white/20 bg-white/10 px-4 py-2 text-sm text-white outline-none placeholder:text-white/50 focus:border-cyan-300 sm:w-80" />
		</div>

		<div class="overflow-x-auto">
			<table class="w-full min-w-220 text-left text-sm">
				<thead>
					<tr class="border-b border-white/20 text-xs uppercase tracking-wider text-white/50">
						<th class="px-3 py-4">Fecha</th>
						<th class="px-3 py-4">Vehículo</th>
						<th class="px-3 py-4">Descripción</th>
						<th class="px-3 py-4">Kilometraje</th>
						<th class="px-3 py-4">Costo</th>
						<th class="px-3 py-4 text-center">Acciones</th>
					</tr>
				</thead>
				<tbody>
					{#each mantenimientosFiltrados as mantenimiento (mantenimiento.id)}
						<tr class="border-b border-white/10 transition hover:bg-white/10">
							<td class="px-3 py-4 whitespace-nowrap">{formatoFecha(mantenimiento.fecha)}</td>
							<td class="px-3 py-4">
								<div class="font-semibold">{mantenimiento.marca} {mantenimiento.modelo}</div>
								<div class="mt-1 text-xs text-white/55">Padrón {mantenimiento.padron} · {mantenimiento.matricula}</div>
							</td>
							<td class="max-w-sm px-3 py-4">{mantenimiento.descripcion}</td>
							<td class="px-3 py-4 whitespace-nowrap">{Number(mantenimiento.kilometraje).toLocaleString('es-UY')} km</td>
							<td class="px-3 py-4 font-semibold whitespace-nowrap">{formatoMoneda(Number(mantenimiento.costo))}</td>
							<td class="px-3 py-3">
								<div class="flex items-center justify-center gap-2">
									<button type="button" onclick={() => (mantenimientoEditar = mantenimiento)} title="Editar mantenimiento" aria-label="Editar mantenimiento"
										class="rounded-lg border border-cyan-300/20 bg-cyan-300/10 p-2 text-cyan-200 transition hover:bg-cyan-300/25 hover:text-white">
										<svg xmlns="http://www.w3.org/2000/svg" width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 20h9"/><path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L8 18l-4 1 1-4Z"/></svg>
									</button>
									<form method="POST" action="?/eliminar" use:enhance onsubmit={(event) => { if (!confirm('¿Eliminar este registro de mantenimiento?')) event.preventDefault(); }}>
										<input type="hidden" name="id" value={mantenimiento.id} />
										<button type="submit" title="Eliminar mantenimiento" aria-label="Eliminar mantenimiento" class="rounded-lg border border-red-300/20 bg-red-400/10 p-2 text-red-200 transition hover:bg-red-400/25 hover:text-white">
											<svg xmlns="http://www.w3.org/2000/svg" width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 6h18"/><path d="M8 6V4h8v2"/><path d="m19 6-1 14H6L5 6"/><path d="M10 11v5M14 11v5"/></svg>
										</button>
									</form>
								</div>
							</td>
						</tr>
					{:else}
						<tr><td colspan="6" class="px-3 py-12 text-center text-white/60">Todavía no hay mantenimientos registrados.</td></tr>
					{/each}
				</tbody>
			</table>
		</div>
	</div>

	{#if mantenimientoEditar}
		<div class="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/60 p-4 backdrop-blur-sm">
			<div class="my-auto w-full max-w-2xl rounded-3xl border border-white/20 bg-[#29366b] p-6 shadow-2xl">
				<div class="mb-6 flex items-center justify-between">
					<div><h2 class="text-xl font-bold">Editar mantenimiento</h2><p class="mt-1 text-sm text-white/60">Modificá los datos del registro.</p></div>
					<button type="button" onclick={() => (mantenimientoEditar = null)} aria-label="Cerrar edición" class="rounded-lg px-3 py-2 text-xl text-white/70 hover:bg-white/10">×</button>
				</div>
				<form method="POST" action="?/editar" use:enhance={() => async ({ result, update }) => { await update(); if (result.type === 'success') mantenimientoEditar = null; }} class="grid grid-cols-1 gap-4 sm:grid-cols-2">
					<input type="hidden" name="id" value={mantenimientoEditar.id} />
					<label class="space-y-2 text-sm text-white/80 sm:col-span-2">Vehículo
						<select name="vehiculo_id" required value={mantenimientoEditar.vehiculo_id} class="w-full rounded-xl border border-white/20 bg-[#344477] px-4 py-3 text-white outline-none focus:border-cyan-300">
							{#each data.vehiculos as vehiculo (vehiculo.id)}<option value={vehiculo.id}>{vehiculo.padron} · {vehiculo.marca} {vehiculo.modelo} · {vehiculo.matricula}</option>{/each}
						</select>
					</label>
					<label class="space-y-2 text-sm text-white/80">Fecha<input name="fecha" type="date" required value={mantenimientoEditar.fecha} class="w-full rounded-xl border border-white/20 bg-white/10 px-4 py-3 text-white outline-none focus:border-cyan-300" /></label>
					<label class="space-y-2 text-sm text-white/80">Kilometraje<input name="kilometraje" type="number" min="0" step="1" required value={mantenimientoEditar.kilometraje} class="w-full rounded-xl border border-white/20 bg-white/10 px-4 py-3 text-white outline-none focus:border-cyan-300" /></label>
					<label class="space-y-2 text-sm text-white/80 sm:col-span-2">Descripción<textarea name="descripcion" required rows="3" value={mantenimientoEditar.descripcion} class="w-full rounded-xl border border-white/20 bg-white/10 px-4 py-3 text-white outline-none focus:border-cyan-300"></textarea></label>
					<label class="space-y-2 text-sm text-white/80">Costo (UYU)<input name="costo" type="number" min="0" step="0.01" required value={mantenimientoEditar.costo} class="w-full rounded-xl border border-white/20 bg-white/10 px-4 py-3 text-white outline-none focus:border-cyan-300" /></label>
					<div class="mt-3 flex justify-end gap-3 sm:col-span-2">
						<button type="button" onclick={() => (mantenimientoEditar = null)} class="rounded-xl border border-white/20 px-5 py-3 text-sm hover:bg-white/10">Cancelar</button>
						<button type="submit" class="rounded-xl bg-linear-to-r from-violet-400 to-cyan-400 px-5 py-3 text-sm font-semibold text-white shadow-lg hover:opacity-90">Guardar cambios</button>
					</div>
				</form>
			</div>
		</div>
	{/if}

	{#if mostrarFormulario}
		<div class="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/60 p-4 backdrop-blur-sm">
			<div class="my-auto w-full max-w-2xl rounded-3xl border border-white/20 bg-[#29366b] p-6 shadow-2xl">
				<div class="mb-6 flex items-center justify-between">
					<div><h2 class="text-xl font-bold">Registrar mantenimiento</h2><p class="mt-1 text-sm text-white/60">Completá los datos del servicio realizado.</p></div>
					<button type="button" onclick={() => (mostrarFormulario = false)} aria-label="Cerrar formulario" class="rounded-lg px-3 py-2 text-xl text-white/70 hover:bg-white/10">×</button>
				</div>
				{#if form?.mensaje && !form?.exito}<div class="mb-4 rounded-xl border border-red-300/30 bg-red-400/15 px-4 py-3 text-sm text-red-100">{form.mensaje}</div>{/if}
				<form method="POST" action="?/crear" use:enhance={() => async ({ result, update }) => { await update(); if (result.type === 'success') mostrarFormulario = false; }} class="grid grid-cols-1 gap-4 sm:grid-cols-2">
					<label class="space-y-2 text-sm text-white/80 sm:col-span-2">Vehículo
						<select name="vehiculo_id" required class="w-full rounded-xl border border-white/20 bg-[#344477] px-4 py-3 text-white outline-none focus:border-cyan-300">
							<option value="">Seleccioná un vehículo</option>
							{#each data.vehiculos as vehiculo (vehiculo.id)}<option value={vehiculo.id}>{vehiculo.padron} · {vehiculo.marca} {vehiculo.modelo} · {vehiculo.matricula}</option>{/each}
						</select>
					</label>
					<label class="space-y-2 text-sm text-white/80">Fecha<input name="fecha" type="date" required value={new Date().toISOString().slice(0, 10)} class="w-full rounded-xl border border-white/20 bg-white/10 px-4 py-3 text-white outline-none focus:border-cyan-300" /></label>
					<label class="space-y-2 text-sm text-white/80">Kilometraje<input name="kilometraje" type="number" min="0" step="1" required class="w-full rounded-xl border border-white/20 bg-white/10 px-4 py-3 text-white outline-none focus:border-cyan-300" /></label>
					<label class="space-y-2 text-sm text-white/80 sm:col-span-2">Descripción<textarea name="descripcion" required rows="3" placeholder="Ej.: cambio de aceite y filtros" class="w-full rounded-xl border border-white/20 bg-white/10 px-4 py-3 text-white outline-none placeholder:text-white/40 focus:border-cyan-300"></textarea></label>
					<label class="space-y-2 text-sm text-white/80">Costo (UYU)<input name="costo" type="number" min="0" step="0.01" value="0" required class="w-full rounded-xl border border-white/20 bg-white/10 px-4 py-3 text-white outline-none focus:border-cyan-300" /></label>
					<div class="mt-3 flex justify-end gap-3 sm:col-span-2">
						<button type="button" onclick={() => (mostrarFormulario = false)} class="rounded-xl border border-white/20 px-5 py-3 text-sm hover:bg-white/10">Cancelar</button>
						<button type="submit" class="rounded-xl bg-linear-to-r from-violet-400 to-cyan-400 px-5 py-3 text-sm font-semibold text-white shadow-lg hover:opacity-90">Guardar mantenimiento</button>
					</div>
				</form>
			</div>
		</div>
	{/if}
</section>
