
<script lang="ts">
 import { enhance } from '$app/forms';
 import type { PageProps } from './$types';

 let { data, form }: PageProps = $props();
 let editarId = $state<number | null>(null);

 type Categoria = {
  id: number;
  nombre: string;
  cantidad_gastos: number;
 };
</script>

<section class="space-y-6">
 <div>
  <p class="text-xs font-semibold tracking-widest text-cyan-200">ADMINISTRACIÓN</p>
  <h1 class="mt-1 text-3xl font-bold">Categorías de gastos</h1>
  <p class="mt-2 text-sm text-white/65">Administrá las categorías disponibles al registrar gastos.</p>
 </div>

 {#if form?.mensaje}
  <div class={`rounded-xl border px-4 py-3 text-sm ${form.exito ? 'border-emerald-300/30 bg-emerald-400/15 text-emerald-100' : 'border-red-300/30 bg-red-400/15 text-red-100'}`}>
   {form.mensaje}
  </div>
 {/if}

 <div class="grid gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(320px,0.8fr)]">
  <div class="rounded-2xl border border-white/20 bg-white/10 p-5">
   <h2 class="mb-4 text-lg font-semibold">Categorías registradas</h2>

   <div class="space-y-3">
    {#each data.categorias as c (c.id)}
     <div class="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-white/10 bg-white/5 p-3">
      <div>
       <p class="font-medium">{c.nombre}</p>
       <p class="text-xs text-white/55">{c.cantidad_gastos} gasto(s) asociado(s)</p>
      </div>

      <div class="flex gap-2">
       <button
        onclick={() => editarId = c.id}
        class="rounded-lg border border-cyan-300/20 bg-cyan-300/10 px-3 py-2 text-xs text-cyan-100"
       >
        Editar
       </button>

       <form
        method="POST"
        action="?/eliminar"
        onsubmit={(e) => {
         if (!confirm('¿Eliminar esta categoría?')) e.preventDefault();
        }}
       >
        <input type="hidden" name="id" value={c.id} />
        <button class="rounded-lg border border-red-300/20 bg-red-400/10 px-3 py-2 text-xs text-red-100">
         Eliminar
        </button>
       </form>
      </div>
     </div>
    {:else}
     <p class="py-8 text-center text-white/60">No hay categorías.</p>
    {/each}
   </div>
  </div>

  <div class="rounded-2xl border border-white/20 bg-white/10 p-5">
   <h2 class="mb-4 text-lg font-semibold">
    {editarId ? 'Editar categoría' : 'Registrar categoría'}
   </h2>

   {#if editarId}
    <form method="POST" action="?/editar" use:enhance class="space-y-4">
     <input type="hidden" name="id" value={editarId} />

     <label class="block space-y-2 text-sm">
      Nombre de la categoría
      <input
       name="nombre"
       required
       minlength="2"
       value={data.categorias.find((c) => c.id === editarId)?.nombre ?? ''}
       class="w-full rounded-xl border border-white/20 bg-white/10 p-3"
      />
     </label>

     <div class="flex gap-2">
      <button class="rounded-xl bg-linear-to-r from-violet-400 to-cyan-400 px-4 py-3 font-semibold">
       Guardar cambios
      </button>
      <button
       type="button"
       onclick={() => editarId = null}
       class="rounded-xl border border-white/20 px-4 py-3"
      >
       Cancelar
      </button>
     </div>
    </form>
   {:else}
    <form method="POST" action="?/crear" use:enhance class="space-y-4">
     <label class="block space-y-2 text-sm">
      Nombre de la categoría
      <input
       name="nombre"
       required
       minlength="2"
       maxlength="80"
       placeholder="Ej.: Combustible"
       class="w-full rounded-xl border border-white/20 bg-white/10 p-3"
      />
     </label>

     <button class="rounded-xl bg-linear-to-r from-violet-400 to-cyan-400 px-5 py-3 font-semibold">
      Guardar categoría
     </button>
    </form>
   {/if}
  </div>
 </div>
</section>
