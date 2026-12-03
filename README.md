# ToDoFlota

**Sistema Web de Gestión y Control Integral de Flotas Vehiculares**

## 1. Descripción del proyecto

ToDoFlota es una aplicación web destinada a la gestión y control centralizado de una flota vehicular. Su objetivo es facilitar el registro de vehículos, el seguimiento de mantenimientos, el control de gastos y la consulta de información relevante para la administración de la flota.

## 2. Funcionalidades previstas

- Registro y consulta de vehículos.
- Administración del historial de mantenimientos.
- Registro y clasificación de gastos.
- Control de vencimientos de seguros y patentes.
- Panel principal con indicadores generales.
- Gestión de usuarios y autenticación.

## 3. Tecnologías utilizadas

- **SvelteKit:** framework para el desarrollo web.
- **TypeScript:** lenguaje de programación.
- **Node.js:** entorno de ejecución.
- **Tailwind CSS:** estilos e interfaz visual.
- **PostgreSQL (Neon):** base de datos prevista.
- **Drizzle ORM:** herramienta prevista para la interacción con la base de datos.
- **Git y GitHub:** control de versiones.

## 4. Estado actual del desarrollo

En esta primera etapa se implementaron las siguientes funcionalidades:

- Estructura inicial del proyecto SvelteKit.
- Layout principal con menú de navegación y pie de página.
- Dashboard con indicadores simulados.
- Rutas para vehículos, mantenimientos y gastos.
- Listado de vehículos mediante GET y función `load`.
- Registro de vehículos mediante POST y Form Actions.
- Validaciones básicas del formulario, incluyendo el control de padrón duplicado.
- Se creó un pdf con las capturas de pantallas 

Los datos utilizados en esta etapa son simulados y se almacenan temporalmente en memoria. La conexión con PostgreSQL se realizará en una etapa posterior.

## 5. Ejecución del proyecto

Requisitos: Node.js y npm instalados.

Clonar el repositorio:

```bash
git clone https://github.com/dinonunezpintado/ToDoFlota.git
```

Ingresar a la carpeta:

```bash
cd ToDoFlota
```

Instalar dependencias:

```bash
npm install
```

Ejecutar el servidor de desarrollo:

```bash
npm run dev
```

Abrir en el navegador:

```text
http://localhost:5173
```

## 6. Integrantes

- **Dino Gastón Núñez Pintado:** https://github.com/dinonunezpintado
- **Daniel Enrique Howell Paz:** https://github.com/Daniel211206

## 7. Próximas etapas

- Sprint 3	Gerenciamento de Estado, Sessões, Cookies e Autenticação	Até 18/12

## 8. Modelo de la base de datos

El proyecto utiliza **PostgreSQL**, alojado en la plataforma Neon, como sistema de gestión de base de datos.

La conexión se configura mediante variables de entorno en el servidor. Las credenciales se almacenan en el archivo `.env`, que está excluido del repositorio mediante `.gitignore`. Para facilitar la configuración del proyecto se incluye un archivo `.env.example`, sin credenciales reales.

### 8.1. Tablas del sistema

La base de datos está organizada en las siguientes tablas:

**Tabla `vehiculos`**

Almacena la información de los vehículos registrados en la flota.

- `id`: identificador único del vehículo.
- `padron`: número de padrón, con restricción de unicidad.
- `matricula`: matrícula del vehículo.
- `marca`: marca.
- `modelo`: modelo.
- `anio`: año de fabricación.
- `kilometraje`: kilometraje actual.
- `estado`: situación actual del vehículo.
- `imagen_url`: dirección de la fotografía del vehículo.
- `seguro_vencimiento`: fecha de vencimiento del seguro.
- `patente_vencimiento`: fecha de vencimiento de la patente.
- `fecha_registro`: fecha de registro del vehículo.

**Tabla `mantenimientos`**

Registra los mantenimientos realizados a los vehículos.

- `id`: identificador único del mantenimiento.
- `vehiculo_id`: referencia al vehículo correspondiente.
- `fecha`: fecha del mantenimiento.
- `descripcion`: detalle del trabajo realizado.
- `kilometraje`: kilometraje del vehículo al momento del mantenimiento.
- `costo`: costo del mantenimiento.
- `fecha_registro`: fecha de registro.

**Tabla `categorias_gastos`**

Almacena las categorías utilizadas para clasificar los gastos de la flota.

- `id`: identificador único de la categoría.
- `nombre`: nombre de la categoría.
- `fecha_registro`: fecha de registro.

Entre las categorías iniciales se encuentran: Combustible, Mantenimiento y reparaciones, Repuestos, Seguro, Patente, Peajes, Lavado y Otros.

**Tabla `gastos`**

Almacena los gastos registrados para cada vehículo y su correspondiente clasificación.

- Registra la información del gasto.
- Permite asociar cada gasto a un vehículo.
- Permite clasificar los gastos mediante las categorías disponibles.

### 8.2. Relaciones entre las tablas

La estructura contempla las siguientes relaciones:

- Un vehículo puede tener varios mantenimientos.
- Un vehículo puede tener varios gastos.
- Una categoría puede estar asociada a varios gastos.
- Cada mantenimiento pertenece a un vehículo.
- Cada gasto se vincula con un vehículo y una categoría.

### 8.3. Acceso a la base de datos

Todas las operaciones de lectura y escritura se realizan desde el servidor mediante las funcionalidades de SvelteKit.

Se utilizan:

- `+page.server.ts` para cargar los registros mediante la función `load`.
- Form Actions para realizar las operaciones de creación, edición y eliminación (CRUD).

No se realizan conexiones directas a PostgreSQL desde el navegador (client-side).

La conexión con Neon se realiza mediante la variable de entorno `DATABASE_URL`, manteniendo las credenciales protegidas y fuera del repositorio público.
---

## 9. Aplicación en línea

ToDoFlota se encuentra disponible para visualización y pruebas.

**🌐 Acceder a la aplicación:** https://to-do-flota.vercel.app/

La aplicación está desplegada en Vercel y permite probar las funcionalidades implementadas del sistema de gestión de flotas.
- Autenticación de usuarios.
- Gestión de vencimientos de seguros y patentes.
- Pruebas y despliegue de la aplicación.

---

**Proyecto académico — Programación Web II**
