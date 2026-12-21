<script lang="ts">
	import logo from '../../lib/assets/logo.png';
	import vehiculos from '../../lib/assets/vehiculos-login.png';

	let { form } = $props();
	let mostrarContrasena = $state(false);
</script>

<svelte:head>
	<title>Iniciar sesión | ToDoFlota</title>
	<meta name="description" content="Acceso al sistema de gestión de flotas ToDoFlota" />
</svelte:head>

<div class="login-page">
	<div class="login-container">
		<section class="hero-panel">
			<div class="hero-header">
				<div class="brand-left">
					<img src={logo} alt="ToDoFlota" />
				</div>
				<h1>Toda tu flota.<br />Todo bajo <span>control.</span></h1>
			</div>

			<div class="hero-content">
				<p class="hero-description">
					Administrá tus vehículos, mantenimientos y gastos<br class="desktop-break" />
					desde un solo lugar.
				</p>

				<div class="features">
					<div class="feature">
						<div class="feature-icon">
							<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8">
								<path d="M5 17h14l1-6H4l1 6Z" />
								<path d="m6 11 2-5h8l2 5M7 17v2m10-2v2M4 13h16" />
								<circle cx="7.5" cy="15" r="1" />
								<circle cx="16.5" cy="15" r="1" />
							</svg>
						</div>
						<span>Gestión de vehículos</span>
					</div>

					<div class="feature">
						<div class="feature-icon">
							<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8">
								<path d="m14.5 6.5 3-3a5 5 0 0 1-6.5 6.5l-7 7a2.1 2.1 0 0 0 3 3l7-7a5 5 0 0 0 6.5-6.5l-3 3-3-3Z" />
							</svg>
						</div>
						<span>Control de mantenimientos</span>
					</div>

					<div class="feature">
						<div class="feature-icon">
							<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8">
								<path d="M4 19V5m0 14h17" />
								<rect x="7" y="12" width="3" height="5" rx=".5" />
								<rect x="13" y="8" width="3" height="9" rx=".5" />
								<rect x="19" y="4" width="3" height="13" rx=".5" />
							</svg>
						</div>
						<span>Seguimiento de gastos</span>
					</div>
				</div>
			</div>

			<div class="vehicles-image">
				<img src={vehiculos} alt="Automóvil, camioneta y camión blancos" />
			</div>
		</section>

		<section class="form-panel">
			<div class="form-card">
				<div class="form-heading">
					<h2>Iniciá sesión</h2>
					<!--<p>Accedé a tu cuenta de ToDoFlota</p>-->
				</div>

				{#if form?.mensaje}
					<div class="error-message" role="alert">{form.mensaje}</div>
				{/if}

				<form method="POST" class="login-form">
					<label class="input-group">
						<span class="input-icon">
							<svg viewBox="0 0 24 24" fill="currentColor">
								<path d="M12 12a4.5 4.5 0 1 0 0-9 4.5 4.5 0 0 0 0 9Zm0 2c-4.1 0-7.5 2.1-7.5 4.7V21h15v-2.3c0-2.6-3.4-4.7-7.5-4.7Z" />
							</svg>
						</span>
						<input name="email" type="email" placeholder="Correo electrónico" autocomplete="username" required />
					</label>

					<label class="input-group">
						<span class="input-icon">
							<svg viewBox="0 0 24 24" fill="currentColor">
								<path d="M18 9h-1V7a5 5 0 0 0-10 0v2H6a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-9a2 2 0 0 0-2-2ZM9 7a3 3 0 0 1 6 0v2H9V7Zm4 9.7V19h-2v-2.3a2 2 0 1 1 2 0Z" />
							</svg>
						</span>
						<input
							name="contrasena"
							type={mostrarContrasena ? 'text' : 'password'}
							placeholder="Contraseña"
							autocomplete="current-password"
							required
						/>
						<button
							type="button"
							class="password-toggle"
							aria-label={mostrarContrasena ? 'Ocultar contraseña' : 'Mostrar contraseña'}
							onclick={() => mostrarContrasena = !mostrarContrasena}
						>
							{#if mostrarContrasena}
								<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8">
									<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Z" />
									<circle cx="12" cy="12" r="3" />
								</svg>
							{:else}
								<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8">
									<path d="m3 3 18 18M10.6 10.6a2 2 0 0 0 2.8 2.8" />
									<path d="M9.9 5.2A10.8 10.8 0 0 1 12 5c6.5 0 10 7 10 7a15 15 0 0 1-3.1 3.9M6.2 6.2C3.5 8 2 12 2 12s3.5 7 10 7c1.2 0 2.3-.2 3.3-.6" />
								</svg>
							{/if}
						</button>
					</label>

					<button type="submit" class="submit-button">Iniciar sesión</button>
				</form>

				<div class="login-footer">Acceso exclusivo para usuarios autorizados</div>
			</div>
		</section>
	</div>
</div>

<style>
	:global(html), :global(body) { min-height: 100%; margin: 0; }

	.login-page {
		position: fixed; inset: 0; z-index: 100; overflow-y: auto;
		background: linear-gradient(112deg, #25164f 0%, #1d3974 55%, #07547d 100%);
		color: #fff; font-family: inherit;
	}

	.login-container {
		box-sizing: border-box; width: 100%; max-width: 1800px; min-height: 100vh;
		margin: 0 auto; padding: 38px 4.8%; display: grid;
		grid-template-columns: minmax(0, 1fr) minmax(470px, .98fr);
		align-items: start; column-gap: 5.5%;
	}

	.hero-panel {
		position: relative; isolation: isolate; box-sizing: border-box; width: 100%;
		min-height: 800px; padding: 0 0 320px; display: flex;
		flex-direction: column; align-items: flex-start;
	}

	.hero-header { display: flex; align-items: center; gap: 24px; width: 100%; }
	.brand-left { flex: 0 0 150px; display: flex; align-items: center; }
	.brand-left img { display: block; width: 150px; height: 145px; object-fit: contain; }

	.hero-header h1 {
		margin: 0; font-size: clamp(34px, 2.8vw, 47px); font-weight: 800;
		line-height: 1.17; letter-spacing: -.9px;
	}
	.hero-header h1 span { color: #35d7b0; }

	.hero-content { position: relative; z-index: 3; margin-top: 24px; width: 100%; }
	.hero-description {
		max-width: 560px; margin: 0; color: rgba(255,255,255,.92);
		font-size: 20px; line-height: 1.6; font-weight: 400;
	}

	.features { position: relative; z-index: 4; margin-top: 26px; display: flex; flex-direction: column; gap: 13px; }
	.feature {
		min-height: 52px; display: flex; align-items: center; gap: 15px;
		font-size: 17px; font-weight: 500; text-shadow: 0 1px 3px rgba(20,30,70,.35);
	}
	.feature-icon {
		flex: 0 0 50px; width: 50px; height: 50px; display: grid; place-items: center;
		border: 1px solid rgba(255,255,255,.16); border-radius: 12px;
		background: rgba(103,91,231,.27); color: #e5efff;
	}
	.feature-icon svg { width: 26px; height: 26px; }

	.vehicles-image {
		position: absolute; z-index: 1; left: 5%; bottom: 180px; width: 110%;
		height: 355px; display: flex; align-items: flex-end; justify-content: center;
		pointer-events: none;
	}
	.vehicles-image img {
		display: block; width: 100%; height: 100%; object-fit: contain;
		object-position: center bottom; filter: drop-shadow(0 10px 10px rgba(0,0,0,.14));
	}

	.form-panel { display: flex; justify-content: center; align-items: flex-start; width: 100%; padding-top: 105px; }
	.form-card {
		box-sizing: border-box; width: 100%; max-width: 540px; padding: 42px 48px 35px;
		border: 1px solid rgba(255,255,255,.2); border-radius: 27px;
		background: rgba(255,255,255,.095); box-shadow: 0 20px 55px rgba(0,0,0,.16);
		backdrop-filter: blur(18px);
	}
	.form-heading h2 { margin: 0; font-size: 29px; font-weight: 700; line-height: 1.25; }
	.login-form { margin-top: 28px; display: flex; flex-direction: column; gap: 13px; }
	.input-group {
		box-sizing: border-box; min-height: 49px; display: flex; align-items: center; gap: 13px;
		padding: 0 15px; border: 1px solid rgba(255,255,255,.14); border-radius: 12px;
		background: rgba(255,255,255,.12); transition: border-color .2s, background .2s;
	}
	.input-group:focus-within { border-color: #53d8e9; background: rgba(255,255,255,.17); }
	.input-icon { flex: 0 0 auto; display: flex; color: rgba(255,255,255,.76); }
	.input-icon svg { width: 20px; height: 20px; }
	.input-group input {
		box-sizing: border-box; width: 100%; min-width: 0; padding: 13px 0;
		border: 0; outline: none; background: transparent; color: #fff; font: inherit; font-size: 15px;
	}
	.input-group input::placeholder { color: rgba(255,255,255,.72); }
	.password-toggle { flex: 0 0 auto; display: flex; padding: 3px; border: 0; background: transparent; color: rgba(255,255,255,.8); cursor: pointer; }
	.password-toggle svg { width: 21px; height: 21px; }
	.submit-button {
		min-height: 51px; margin-top: 9px; border: 0; border-radius: 13px;
		background: linear-gradient(100deg, #6924ed 0%, #4568ef 52%, #18cda2 100%);
		color: #fff; font-size: 16px; font-weight: 700; box-shadow: 0 8px 20px rgba(44,62,180,.22); cursor: pointer;
		transition: transform .2s, filter .2s;
	}
	.submit-button:hover { transform: translateY(-2px); filter: brightness(1.08); }
	.login-footer { margin-top: 27px; text-align: center; font-size: 13px; color: rgba(255,255,255,.68); }
	.error-message { margin-top: 18px; padding: 12px 14px; border: 1px solid rgba(255,120,120,.35); border-radius: 11px; background: rgba(255,70,70,.13); color: #ffe0e0; font-size: 14px; }

	@media (min-width: 1500px) {
		.hero-panel { min-height: 820px; }
		.vehicles-image { height: 385px; bottom: 180px; }
		.form-panel { padding-top: 105px; }
	}
	@media (max-width: 1050px) {
		.login-container { grid-template-columns: minmax(0,1fr) minmax(390px,.95fr); column-gap: 3%; padding-left: 3%; padding-right: 3%; }
		.hero-header { gap: 14px; }
		.brand-left { flex-basis: 115px; }
		.brand-left img { width: 115px; height: 115px; }
		.hero-header h1 { font-size: clamp(29px,3vw,38px); }
		.form-card { padding-left: 30px; padding-right: 30px; }
		.vehicles-image { height: 300px; }
	}
	@media (max-width: 800px) {
		.login-page { position: absolute; min-height: 100%; }
		.login-container { min-height: 100vh; grid-template-columns: 1fr; gap: 18px; padding: 24px 6%; }
		.hero-panel { min-height: 650px; padding-bottom: 250px; }
		.hero-header { gap: 16px; }
		.brand-left { flex-basis: 105px; }
		.brand-left img { width: 105px; height: 105px; }
		.hero-header h1 { font-size: clamp(27px,5vw,40px); }
		.hero-content { margin-top: 16px; }
		.hero-description { font-size: 17px; }
		.vehicles-image { left: 0; width: 100%; height: 260px; bottom: 0; }
		.form-panel { padding-top: 0; }
		.form-card { max-width: 540px; }
	}
	@media (max-width: 480px) {
		.login-container { padding: 18px 17px 28px; }
		.hero-panel { min-height: 590px; padding-bottom: 190px; }
		.hero-header { gap: 10px; }
		.brand-left { flex-basis: 82px; }
		.brand-left img { width: 82px; height: 82px; }
		.hero-header h1 { font-size: 26px; letter-spacing: -.5px; }
		.hero-description { font-size: 15px; }
		.desktop-break { display: none; }
		.features { margin-top: 17px; gap: 7px; }
		.feature { min-height: 38px; font-size: 13px; }
		.feature-icon { flex-basis: 38px; width: 38px; height: 38px; }
		.feature-icon svg { width: 20px; height: 20px; }
		.vehicles-image { height: 185px; }
		.form-card { padding: 27px 20px; border-radius: 21px; }
	}
</style>
