# ToDoFlota

**Sistema web de gestión y control integral de flotas vehiculares**

ToDoFlota es una aplicación web para administrar una flota vehicular
desde un único lugar. Permite registrar vehículos, controlar
mantenimientos y gastos, consultar vencimientos y gestionar el acceso de
los usuarios según su rol.

-   **Aplicación en producción:** https://to-do-flota.vercel.app/
-   **Repositorio:** https://github.com/dinonunezpintado/ToDoFlota

## 1. Funcionalidades

### Gestión de flota

-   Registro, consulta, edición y eliminación de vehículos.
-   Almacenamiento y visualización de fotografías de los vehículos.
-   Control de matrícula, padrón, marca, modelo, año, kilometraje y
    estado.
-   Seguimiento de vencimientos de seguros y patentes.
-   Registro y consulta de mantenimientos.
-   Registro y clasificación de gastos por vehículo y categoría.
-   Panel principal con indicadores del sistema.

### Usuarios y autenticación

-   Inicio de sesión y cierre de sesión.
-   Contraseñas almacenadas como hash; no se guardan en texto plano.
-   Sesiones administradas desde el servidor mediante cookies HTTP-Only.
-   Validación de la sesión en las solicitudes del servidor.
-   Protección de las rutas privadas.
-   Dos roles: administrador y usuario común.
-   Administración de usuarios y categorías de gastos reservada al
    administrador.

**Alta de usuarios:** el registro público está deshabilitado. Los
usuarios son creados por un administrador desde la sección de
administración.

## 2. Tecnologías utilizadas

-   **SvelteKit** y **Svelte:** framework de la aplicación.
-   **TypeScript:** lenguaje de programación.
-   **Node.js y npm:** entorno de ejecución y gestión de dependencias.
-   **Tailwind CSS:** estilos de la interfaz.
-   **PostgreSQL en Neon:** base de datos.
-   **Cloudinary:** almacenamiento de imágenes de vehículos.
-   **Git y GitHub:** control de versiones.
-   **Vercel:** despliegue de la aplicación.

Las operaciones que acceden a la base de datos y los procesos de
autenticación se ejecutan en el servidor.

## 3. Arquitectura de autenticación y sesiones

El sistema utiliza autenticación gestionada en el servidor de SvelteKit.

### Flujo de inicio de sesión

1.  El usuario envía sus credenciales desde el formulario de login.
2.  Una Form Action del servidor valida los datos.
3.  Se verifica la contraseña contra el hash almacenado en la base de
    datos.
4.  Si las credenciales son válidas, se crea una sesión.
5.  El identificador o token de sesión se guarda en una cookie
    configurada como `httpOnly`.
6.  El servidor utiliza esa cookie para reconocer al usuario en las
    siguientes solicitudes.

### Validación de sesión y protección de rutas

-   `src/hooks.server.ts` valida la sesión en las solicitudes y asigna
    el usuario autenticado y los datos de sesión a `event.locals`.
-   Las rutas privadas redirigen a `/login` cuando no existe una sesión
    válida.
-   Las rutas de administración comprueban que el usuario tenga el rol
    de administrador.
-   `src/routes/+layout.server.ts` comparte con la interfaz los datos
    del usuario conectado.
-   `src/routes/+layout.svelte` muestra el estado de autenticación y
    permite cerrar sesión.
-   El cierre de sesión se procesa en el servidor, elimina la sesión y
    limpia la cookie.

La autenticación no depende de `localStorage` ni de una validación
realizada únicamente en el navegador.

### Archivos principales

  -------------------------------------------------------------------------
  Archivo                               Responsabilidad
  ------------------------------------- -----------------------------------
  `src/hooks.server.ts`                 Validar la sesión y completar
                                        `event.locals`; proteger rutas.

  `src/lib/server/auth.ts`              Funciones de autenticación, gestión
                                        de sesiones y validación de
                                        credenciales.

  `src/routes/login/+page.server.ts`    Procesar el inicio de sesión
                                        mediante Form Actions.

  `src/routes/logout/+page.server.ts`   Procesar el cierre de sesión en el
                                        servidor.

  `src/routes/+layout.server.ts`        Compartir los datos del usuario
                                        autenticado con el layout.

  `src/routes/+layout.svelte`           Mostrar el usuario conectado y la
                                        opción de salir.

  `src/routes/admin/usuarios/`          Administración de usuarios,
                                        disponible para administradores.

  `src/routes/admin/categorias/`        Administración de categorías de
                                        gastos, disponible para
                                        administradores.
  -------------------------------------------------------------------------

## 4. Base de datos

La aplicación utiliza PostgreSQL alojado en Neon. La conexión se
configura mediante la variable `DATABASE_URL`, utilizada exclusivamente
desde el servidor.

Entre las tablas del sistema se encuentran:

-   `vehiculos`: información de los vehículos, sus datos
    identificatorios, estado, kilometraje, imagen y vencimientos.
-   `mantenimientos`: trabajos realizados a los vehículos.
-   `gastos`: gastos asociados a vehículos y categorías.
-   `categorias_gastos`: categorías disponibles para clasificar gastos.
-   `usuarios`: cuentas de acceso, datos de usuario, rol y hash de
    contraseña.
-   `sesiones`: sesiones de autenticación administradas por el servidor.

Las relaciones permiten asociar mantenimientos y gastos con sus
vehículos, gastos con sus categorías y sesiones con los usuarios
correspondientes.

> Para consultar la definición exacta de columnas, tipos y
> restricciones, revisar los scripts SQL del directorio `database/` y el
> esquema vigente en Neon.

## 5. Variables de entorno

Crear un archivo `.env` en la raíz del proyecto. Tomar como referencia
`.env.example` y completar los valores correspondientes:

``` env
DATABASE_URL=""
CLOUDINARY_CLOUD_NAME=""
CLOUDINARY_API_KEY=""
CLOUDINARY_API_SECRET=""
```

-   `DATABASE_URL`: cadena de conexión de PostgreSQL en Neon.
-   `CLOUDINARY_CLOUD_NAME`: nombre de la cuenta de Cloudinary.
-   `CLOUDINARY_API_KEY`: clave de API de Cloudinary.
-   `CLOUDINARY_API_SECRET`: secreto de API de Cloudinary.

**Seguridad:** no publicar el archivo `.env`, no compartir sus valores y
no subirlo al repositorio. El repositorio debe contener únicamente
`.env.example`, sin credenciales reales. En Vercel, configurar estas
variables en los ajustes del proyecto y en los entornos de despliegue
que correspondan.

## 6. Instalación y ejecución local

### Requisitos

-   Node.js instalado.
-   npm.
-   Acceso a una base de datos PostgreSQL en Neon.
-   Una cuenta de Cloudinary para las imágenes.

### Clonar el repositorio

``` bash
git clone https://github.com/dinonunezpintado/ToDoFlota.git
cd ToDoFlota
```

### Instalar dependencias

``` bash
npm install
```

### Configurar las variables

Crear `.env` en la raíz del proyecto y completar las variables indicadas
en la sección anterior.

### Ejecutar en desarrollo

``` bash
npm run dev
```

Abrir http://localhost:5173 en el navegador.

### Verificar el proyecto

``` bash
npm run check
```

## 7. Roles y permisos

-   **Administrador:** puede utilizar las funcionalidades del sistema y
    acceder a la administración de usuarios y categorías de gastos.
-   **Usuario común:** puede utilizar los módulos operativos de la
    aplicación, pero no puede acceder a las rutas de administración.

La autorización se verifica en el servidor; ocultar enlaces en la
interfaz no es el único mecanismo de protección.

## 8. Despliegue

La aplicación está desplegada en Vercel y utiliza PostgreSQL en Neon y
Cloudinary.

**Aplicación:** https://to-do-flota.vercel.app/

Para que el despliegue funcione, las variables de entorno deben estar
configuradas en el proyecto de Vercel. Los cambios enviados a la rama
principal del repositorio pueden activar un nuevo despliegue automático.

## 9. Integrantes

-   **Dino Gastón Núñez Pintado:** https://github.com/dinonunezpintado
-   **Daniel Enrique Howell Paz:** https://github.com/Daniel211206

## 10. Proyecto académico

**Asignatura:** Programación Web II\
**Proyecto:** ToDoFlota --- Sistema web de gestión y control integral de
flotas vehiculares.

------------------------------------------------------------------------
