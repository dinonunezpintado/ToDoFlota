<script lang="ts">
 import './layout.css';
 import type { LayoutProps } from './$types';
 import { page } from '$app/state';
 import logo from '#lib/assets/logo.png';
 let { children, data }: LayoutProps = $props();
 const usuario = $derived(data.usuario);
 const opcionesMenu = [
  { nombre: 'Dashboard', icono: '📊', ruta: '/' },
  { nombre: 'Vehículos', icono: '🚗', ruta: '/vehiculos' },
  { nombre: 'Mantenimientos', icono: '⚙', ruta: '/mantenimientos' },
  { nombre: 'Gastos', icono: '💲', ruta: '/gastos' }
 ];
</script>
<svelte:head><title>ToDoFlota | Gestión de flotas</title><meta name="description" content="Sistema de gestión y control integral de flotas vehiculares" /></svelte:head>
<div class="min-h-screen bg-gradient-to-br from-[#34245f] via-[#263b78] to-[#087d9c] p-3 text-white md:p-6">
 <div class="mx-auto flex min-h-[calc(100vh-3rem)] max-w-[1700px] gap-5">
  {#if usuario}
   <aside class="hidden w-64 shrink-0 flex-col rounded-3xl border border-white/20 bg-white/10 p-5 shadow-xl backdrop-blur-xl md:flex">
    <div class="mb-6 flex h-48 w-full items-center justify-center"><img src={logo} alt="ToDoFlota" class="h-full w-full object-contain" /></div>
    <p class="mb-4 px-3 text-xs font-semibold uppercase tracking-widest text-white/50">Menú principal</p>
    <nav class="flex flex-col gap-2">
     {#each opcionesMenu as opcion}
      <a href={opcion.ruta} aria-current={page.url.pathname === opcion.ruta ? 'page' : undefined} class={`flex items-center gap-4 rounded-xl px-4 py-3 transition-all duration-200 ${page.url.pathname === opcion.ruta ? 'border border-white/20 bg-white/20 text-white shadow-lg' : 'text-white/70 hover:bg-white/10 hover:text-white'}`}><span class="w-6 text-center text-lg">{opcion.icono}</span><span class="text-sm font-medium">{opcion.nombre}</span></a>
     {/each}
     {#if usuario.rol === 'admin'}
      <div class="my-3 border-t border-white/15"></div><p class="px-3 text-xs font-semibold uppercase tracking-widest text-cyan-200">Administración</p>
      <a href="/admin/usuarios" class={`flex items-center gap-4 rounded-xl px-4 py-3 text-sm transition ${page.url.pathname.startsWith('/admin/usuarios') ? 'bg-white/20 text-white' : 'text-white/70 hover:bg-white/10'}`}><span class="w-6 text-center">👥</span>Usuarios</a>
      <a href="/admin/categorias" class={`flex items-center gap-4 rounded-xl px-4 py-3 text-sm transition ${page.url.pathname.startsWith('/admin/categorias') ? 'bg-white/20 text-white' : 'text-white/70 hover:bg-white/10'}`}><span class="w-6 text-center">🏷️</span>Categorías de gastos</a>
     {/if}
    </nav>
   </aside>
  {/if}
  <div class="min-w-0 flex-1">
   {#if usuario}
    <header class="mb-6 flex items-center justify-between rounded-3xl border border-white/20 bg-white/10 px-5 py-4 shadow-lg backdrop-blur-xl md:px-8">
     <div><h2 class="text-xl font-semibold md:text-2xl">Bienvenido {usuario.nombre}</h2><p class="mt-1 text-xs text-white/60">{usuario.email} · {usuario.rol === 'admin' ? 'Administrador' : 'Usuario'}</p></div>
     <form method="POST" action="/logout?/salir"><button type="submit" title="Cerrar sesión" aria-label="Cerrar sesión" class="flex h-12 w-12 items-center justify-center rounded-full border border-white/25 bg-white/10 text-white shadow-lg transition hover:bg-red-400/20"><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="h-6 w-6" aria-hidden="true"><path d="M12 2v10"/><path d="M6.2 5.8a9 9 0 1 0 11.6 0"/></svg></button></form>
    </header>
   {/if}
   <main>{@render children()}</main>
   {#if usuario}<footer class="py-6 text-center text-xs text-white/40">ToDoFlota © 2026 · Sistema de gestión vehicular</footer>{/if}
  </div>
 </div>
</div>
