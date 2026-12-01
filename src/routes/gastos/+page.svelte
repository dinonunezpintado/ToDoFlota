<script lang="ts">
	import { enhance } from '$app/forms';
	import type { PageProps } from './$types';

	let { data, form }: PageProps = $props();
	let busqueda = $state('');
	let filtroVehiculo = $state('todos');
	let filtroCategoria = $state('todas');
	let mostrarFormulario = $state(false);
	let gastoEditar = $state<(typeof data.gastos)[number] | null>(null);

	let gastos = $derived(data.gastos);
	let gastosFiltrados = $derived(
		gastos.filter((g) => {
			const coincideTexto = [g.padron, g.matricula, g.marca, g.modelo, g.descripcion, g.categoria]
				.some((valor) => valor.toLowerCase().includes(busqueda.toLowerCase()));
			const coincideVehiculo = filtroVehiculo === 'todos' || String(g.vehiculo_id) === filtroVehiculo;
			const coincideCategoria = filtroCategoria === 'todas' || String(g.categoria_id) === filtroCategoria;
			return coincideTexto && coincideVehiculo && coincideCategoria;
		})
	);
	let totalFiltrado = $derived(gastosFiltrados.reduce((total, g) => total + Number(g.importe), 0));

	const formatoMoneda = (valor: number) =>
		valor.toLocaleString('es-UY', { style: 'currency', currency: 'UYU', maximumFractionDigits: 2 });
	const formatoFecha = (valor: string) => {
		const [anio, mes, dia] = valor.split('-');
		return `${dia}/${mes}/${anio}`;
	};
	const fechaHoy = () => {
		const ahora = new Date();
		const local = new Date(ahora.getTime() - ahora.getTimezoneOffset() * 60000);
		return local.toISOString().slice(0, 10);
	};
</script>

<section class="space-y-6">
	<div class="flex flex-wrap items-center justify-between gap-4">
		<div>
			<p class="text-xs font-semibold tracking-widest text-cyan-200">ADMINISTRACIÓN</p>
			<h1 class="mt-1 text-3xl font-bold">Gestión de gastos</h1>
			<p class="mt-2 text-sm text-white/65">Registrá y consultá los gastos de cada vehículo de tu flota.</p>
		</div>
		<button type="button" onclick={() => (mostrarFormulario = true)} disabled={data.vehiculos.length === 0 || data.categorias.length === 0}
			class="rounded-xl bg-white px-5 py-3 text-sm font-semibold text-indigo-800 shadow-lg transition hover:-translate-y-0.5 hover:bg-cyan-50 disabled:cursor-not-allowed disabled:opacity-50">
			+ Registrar gasto
		</button>
	</div>

	{#if form?.mensaje}
		<div class={`rounded-xl border px-4 py-3 text-sm ${form.exito ? 'border-emerald-300/30 bg-emerald-400/15 text-emerald-100' : 'border-red-300/30 bg-red-400/15 text-red-100'}`}>
			{form.mensaje}
		</div>
	{/if}

	<div class="grid grid-cols-1 gap-4 sm:grid-cols-3">
		<div class="rounded-2xl border border-white/20 bg-white/10 p-5 shadow-lg backdrop-blur-xl">
			<p class="text-sm text-white/65">Gastos registrados</p>
			<p class="mt-2 text-3xl font-bold">{gastos.length}</p>
		</div>
		<div class="rounded-2xl border border-white/20 bg-white/10 p-5 shadow-lg backdrop-blur-xl">
			<p class="text-sm text-white/65">Gastos del mes</p>
			<p class="mt-2 text-2xl font-bold text-emerald-300">{formatoMoneda(data.totalMes)}</p>
		</div>
		<div class="rounded-2xl border border-white/20 bg-white/10 p-5 shadow-lg backdrop-blur-xl">
			<p class="text-sm text-white/65">Total de la selección</p>
			<p class="mt-2 text-2xl font-bold text-cyan-200">{formatoMoneda(totalFiltrado)}</p>
		</div>
	</div>

	<div class="rounded-2xl border border-white/20 bg-white/10 p-5 shadow-xl backdrop-blur-xl">
		<div class="mb-5 flex flex-wrap items-center justify-between gap-3">
			<div>
				<h2 class="text-lg font-semibold">Listado de gastos</h2>
				<p class="mt-1 text-xs text-white/55">Mostrando {gastosFiltrados.length} de {gastos.length} registros</p>
			</div>
			<div class="flex w-full flex-wrap gap-2 lg:w-auto">
				<input bind:value={busqueda} type="search" placeholder="Buscar gasto..."
					class="min-w-48 flex-1 rounded-xl border border-white/20 bg-white/10 px-4 py-2 text-sm text-white outline-none placeholder:text-white/50 focus:border-cyan-300 lg:w-56" />
				<select bind:value={filtroVehiculo} class="rounded-xl border border-white/20 bg-[#344477] px-3 py-2 text-sm text-white outline-none">
					<option value="todos">Todos los vehículos</option>
					{#each data.vehiculos as vehiculo (vehiculo.id)}
						<option value={String(vehiculo.id)}>{vehiculo.padron} · {vehiculo.matricula}</option>
					{/each}
				</select>
				<select bind:value={filtroCategoria} class="rounded-xl border border-white/20 bg-[#344477] px-3 py-2 text-sm text-white outline-none">
					<option value="todas">Todas las categorías</option>
					{#each data.categorias as categoria (categoria.id)}
						<option value={String(categoria.id)}>{categoria.nombre}</option>
					{/each}
				</select>
			</div>
		</div>

		<div class="overflow-x-auto">
			<table class="w-full min-w-220 text-left text-sm">
				<thead>
					<tr class="border-b border-white/20 text-xs uppercase tracking-wider text-white/50">
						<th class="px-3 py-4">Fecha</th>
						<th class="px-3 py-4">Vehículo</th>
						<th class="px-3 py-4">Categoría</th>
						<th class="px-3 py-4">Descripción</th>
						<th class="px-3 py-4">Importe</th>
						<th class="px-3 py-4 text-center">Acciones</th>
					</tr>
				</thead>
				<tbody>
					{#each gastosFiltrados as gasto (gasto.id)}
						<tr class="border-b border-white/10 transition hover:bg-white/10">
							<td class="px-3 py-4 whitespace-nowrap">{formatoFecha(gasto.fecha)}</td>
							<td class="px-3 py-4">
								<div class="font-semibold">{gasto.marca} {gasto.modelo}</div>
								<div class="mt-1 text-xs text-white/55">Padrón {gasto.padron} · {gasto.matricula}</div>
							</td>
							<td class="px-3 py-4">{gasto.categoria}</td>
							<td class="max-w-sm px-3 py-4">{gasto.descripcion}</td>
							<td class="px-3 py-4 font-semibold whitespace-nowrap">{formatoMoneda(Number(gasto.importe))}</td>
							<td class="px-3 py-3">
								<div class="flex items-center justify-center gap-2">
									<button type="button" onclick={() => (gastoEditar = gasto)} title="Editar gasto" aria-label="Editar gasto"
										class="rounded-lg border border-cyan-300/20 bg-cyan-300/10 p-2 text-cyan-200 transition hover:bg-cyan-300/25 hover:text-white">
										<svg xmlns="http://www.w3.org/2000/svg" width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 20h9"/><path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L8 18l-4 1 1-4Z"/></svg>
									</button>
									<form method="POST" action="?/eliminar" use:enhance onsubmit={(event) => { if (!confirm('¿Eliminar este gasto?')) event.preventDefault(); }}>
										<input type="hidden" name="id" value={gasto.id} />
										<button type="submit" title="Eliminar gasto" aria-label="Eliminar gasto" class="rounded-lg border border-red-300/20 bg-red-400/10 p-2 text-red-200 transition hover:bg-red-400/25 hover:text-white">
											<svg xmlns="http://www.w3.org/2000/svg" width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 6h18"/><path d="M8 6V4h8v2"/><path d="m19 6-1 14H6L5 6"/><path d="M10 11v5M14 11v5"/></svg>
										</button>
									</form>
								</div>
							</td>
						</tr>
					{:else}
						<tr><td colspan="6" class="px-3 py-12 text-center text-white/60">Todavía no hay gastos registrados.</td></tr>
					{/each}
				</tbody>
			</table>
		</div>
	</div>

	{#if gastoEditar}
		<div class="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/60 p-4 backdrop-blur-sm">
			<div class="my-auto w-full max-w-2xl rounded-3xl border border-white/20 bg-[#29366b] p-6 shadow-2xl">
				<div class="mb-6 flex items-center justify-between">
					<div><h2 class="text-xl font-bold">Editar gasto</h2><p class="mt-1 text-sm text-white/60">Modificá los datos del registro.</p></div>
					<button type="button" onclick={() => (gastoEditar = null)} aria-label="Cerrar edición" class="rounded-lg px-3 py-2 text-xl text-white/70 hover:bg-white/10">×</button>
				</div>
				<form method="POST" action="?/editar" use:enhance={() => async ({ result, update }) => { await update(); if (result.type === 'success') gastoEditar = null; }} class="grid grid-cols-1 gap-4 sm:grid-cols-2">
					<input type="hidden" name="id" value={gastoEditar.id} />
					<label class="space-y-2 text-sm text-white/80 sm:col-span-2">Vehículo
						<select name="vehiculo_id" required value={gastoEditar.vehiculo_id} class="w-full rounded-xl border border-white/20 bg-[#344477] px-4 py-3 text-white outline-none focus:border-cyan-300">
							{#each data.vehiculos as vehiculo (vehiculo.id)}<option value={vehiculo.id}>{vehiculo.padron} · {vehiculo.marca} {vehiculo.modelo} · {vehiculo.matricula}</option>{/each}
						</select>
					</label>
					<label class="space-y-2 text-sm text-white/80">Categoría
						<select name="categoria_id" required value={gastoEditar.categoria_id} class="w-full rounded-xl border border-white/20 bg-[#344477] px-4 py-3 text-white outline-none focus:border-cyan-300">
							{#each data.categorias as categoria (categoria.id)}<option value={categoria.id}>{categoria.nombre}</option>{/each}
						</select>
					</label>
					<label class="space-y-2 text-sm text-white/80">Fecha<input name="fecha" type="date" required value={gastoEditar.fecha} class="w-full rounded-xl border border-white/20 bg-white/10 px-4 py-3 text-white outline-none focus:border-cyan-300" /></label>
					<label class="space-y-2 text-sm text-white/80 sm:col-span-2">Descripción<textarea name="descripcion" required rows="3" value={gastoEditar.descripcion} class="w-full rounded-xl border border-white/20 bg-white/10 px-4 py-3 text-white outline-none focus:border-cyan-300"></textarea></label>
					<label class="space-y-2 text-sm text-white/80">Importe (UYU)<input name="importe" type="number" min="0" step="0.01" required value={gastoEditar.importe} class="w-full rounded-xl border border-white/20 bg-white/10 px-4 py-3 text-white outline-none focus:border-cyan-300" /></label>
					<div class="mt-3 flex justify-end gap-3 sm:col-span-2">
						<button type="button" onclick={() => (gastoEditar = null)} class="rounded-xl border border-white/20 px-5 py-3 text-sm hover:bg-white/10">Cancelar</button>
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
					<div><h2 class="text-xl font-bold">Registrar gasto</h2><p class="mt-1 text-sm text-white/60">Completá los datos del gasto realizado.</p></div>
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
					<label class="space-y-2 text-sm text-white/80">Categoría
						<select name="categoria_id" required class="w-full rounded-xl border border-white/20 bg-[#344477] px-4 py-3 text-white outline-none focus:border-cyan-300">
							<option value="">Seleccioná una categoría</option>
							{#each data.categorias as categoria (categoria.id)}<option value={categoria.id}>{categoria.nombre}</option>{/each}
						</select>
					</label>
					<label class="space-y-2 text-sm text-white/80">Fecha<input name="fecha" type="date" required value={fechaHoy()} class="w-full rounded-xl border border-white/20 bg-white/10 px-4 py-3 text-white outline-none focus:border-cyan-300" /></label>
					<label class="space-y-2 text-sm text-white/80 sm:col-span-2">Descripción<textarea name="descripcion" required rows="3" placeholder="Ej.: carga de combustible" class="w-full rounded-xl border border-white/20 bg-white/10 px-4 py-3 text-white outline-none placeholder:text-white/40 focus:border-cyan-300"></textarea></label>
					<label class="space-y-2 text-sm text-white/80">Importe (UYU)<input name="importe" type="number" min="0" step="0.01" value="0" required class="w-full rounded-xl border border-white/20 bg-white/10 px-4 py-3 text-white outline-none focus:border-cyan-300" /></label>
					<div class="mt-3 flex justify-end gap-3 sm:col-span-2">
						<button type="button" onclick={() => (mostrarFormulario = false)} class="rounded-xl border border-white/20 px-5 py-3 text-sm hover:bg-white/10">Cancelar</button>
						<button type="submit" class="rounded-xl bg-linear-to-r from-violet-400 to-cyan-400 px-5 py-3 text-sm font-semibold text-white shadow-lg hover:opacity-90">Guardar gasto</button>
					</div>
				</form>
			</div>
		</div>
	{/if}
</section>
