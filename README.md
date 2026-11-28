# Panel de publicaciones

Aplicación de una sola página (SPA) hecha con React, TypeScript, Redux Toolkit y PrimeReact sobre la API pública [DummyJSON](https://dummyjson.com). Permite iniciar sesión con JWT, consultar publicaciones en una tabla con búsqueda, filtros y paginación, crearlas, editarlas y eliminarlas, y leer un documento PDF de ayuda.

Deployment: https://react-test-two-smoky.vercel.app/

## Requisitos

- Node.js 26 y npm.
- Docker (opcional), para ejecutar la aplicación en un contenedor.

## Instalación y uso

```sh
npm install
npm run dev
```

La aplicación queda disponible en `http://localhost:5173`.

Usuario de prueba:

| Usuario  | Contraseña   |
| -------- | ------------ |
| `emilys` | `emilyspass` |

El usuario que indica la guía (`kminchelle`) no existe en DummyJSON.

## Comandos

| Comando                | Descripción                                                     |
| ---------------------- | --------------------------------------------------------------- |
| `npm run dev`          | Servidor de desarrollo.                                         |
| `npm run build`        | Verifica los tipos y genera la versión de producción en `dist`. |
| `npm run preview`      | Sirve la versión de producción generada.                        |
| `npm run lint`         | Ejecuta ESLint.                                                 |
| `npm run format`       | Formatea el código con Prettier.                                |
| `npm run format:check` | Verifica el formato sin modificar archivos.                     |
| `npm test`             | Pruebas unitarias y de integración con Vitest.                  |
| `npm run test:e2e`     | Pruebas end-to-end con Playwright.                              |

Antes de la primera ejecución de `npm run test:e2e` hay que instalar el navegador:

```sh
npx playwright install chromium
```

Las pruebas end-to-end generan la versión de producción, la sirven en el puerto 4173 y usan la API real de DummyJSON, por lo que necesitan conexión a internet.

## Docker

```sh
docker compose up --build
```

La aplicación queda disponible en `http://localhost:8080`. La imagen compila el proyecto con Node y sirve el resultado con nginx, que redirige todas las rutas a `index.html` y comprime los archivos con gzip.

## Dependencias principales

| Paquete                           | Versión         | Uso                                    |
| --------------------------------- | --------------- | -------------------------------------- |
| React                             | 19.3            | Interfaz de usuario.                   |
| TypeScript                        | 6.0             | Tipado estricto.                       |
| Vite                              | 8.4             | Servidor de desarrollo y compilación.  |
| Redux Toolkit                     | 2.15            | Estado global y RTK Query para la API. |
| React Router                      | 8.5             | Rutas públicas y privadas.             |
| PrimeReact, PrimeFlex, PrimeIcons | 10.9, 3.3, 8.0  | Componentes, utilidades CSS e iconos.  |
| react-hook-form                   | 7.92            | Validación de formularios.             |
| react-pdf                         | 11.1            | Visualización del PDF.                 |
| primelocale                       | 2.8             | Textos de PrimeReact en español.       |
| Vitest, Testing Library, jsdom    | 5.1, 16.3, 31.0 | Pruebas unitarias y de integración.    |
| Playwright                        | 1.65            | Pruebas end-to-end.                    |
| ESLint, Prettier                  | 10.15, 3.10     | Calidad y formato del código.          |

El proyecto usa PrimeReact 10 porque PrimeReact 11 no incluye los temas CSS que pide la guía (`lara-light-blue`), y PrimeFlex 3 porque PrimeFlex 4 depende de las variables CSS de PrimeReact 11.

## Arquitectura

```
src/
  components/   Componentes reutilizables (Docs, Login, Posts)
  hooks/        Hooks propios
  layouts/      Estructura común de las páginas privadas
  pages/        Una página por ruta
  routes/       Rutas, protección de rutas y carga diferida
  services/     Endpoints de RTK Query
  store/        Store, middleware y slices
  types/        Tipos compartidos
  utils/        Funciones auxiliares
  tests/        Pruebas con Vitest y, en tests/e2e, con Playwright
```

Estado global con Redux Toolkit:

- `auth`: token y usuario. Se guarda en `localStorage` y se restaura al recargar.
- `posts`: paginación, filtro activo y cambios locales (publicaciones creadas, editadas y eliminadas). Se guarda en `localStorage`.
- `users`: nombres de usuario ya recibidos, para no volver a pedirlos.
- `ui`: notificaciones (Toast) y solicitudes en curso, que muestran la barra de carga.

Todas las llamadas a la API pasan por RTK Query, que agrega el token en el encabezado `Authorization` y cierra la sesión si la API responde 401. Al cerrar sesión se limpian los cuatro slices, `localStorage` y la caché de la API.

DummyJSON simula las escrituras sin guardarlas. Por eso la aplicación guarda localmente las publicaciones creadas, editadas y eliminadas, y las aplica sobre los datos del servidor. Crear, editar y eliminar son optimistas: el cambio se ve de inmediato y se revierte con un aviso si el servidor responde con error.

La búsqueda y los filtros también se aplican a estos cambios locales: las publicaciones creadas o editadas que coinciden aparecen primero, y una publicación editada se busca por su texto editado. Con un filtro activo, el total de la paginación puede diferir en una o dos publicaciones cuando hay publicaciones editadas, porque la tabla no sabe en qué página del servidor está cada una.

El visor de PDF se carga de forma diferida, por lo que PDF.js solo se descarga al abrir la sección "Ayuda".

## Decisiones respecto a la guía

- **Búsqueda:** `globalFilter` se usa en modo `lazy`, así que la búsqueda y la paginación se resuelven en el servidor con `/posts/search`.
- **Un filtro a la vez:** DummyJSON acepta un solo filtro por solicitud (texto, usuario o tag), así que elegir uno limpia los demás, y el filtro de tags admite un tag.
- **Solicitudes HTTP:** se usa `fetch` a través de RTK Query en lugar de Axios.

## Pruebas

| Caso de la guía              | Vitest                        | Playwright          |
| ---------------------------- | ----------------------------- | ------------------- |
| 1. Login correcto            | `pages/LoginPage.test.tsx`    | `e2e/auth.spec.ts`  |
| 2. Login inválido            | `pages/LoginPage.test.tsx`    | `e2e/auth.spec.ts`  |
| 3. GET /posts con paginación | `pages/PostsPage.test.tsx`    | `e2e/posts.spec.ts` |
| 4. POST /posts/add           | `pages/PostFormPage.test.tsx` | `e2e/posts.spec.ts` |
| 5. PUT /posts/:id            | `pages/PostFormPage.test.tsx` | —                   |
| 6. DELETE /posts/:id         | `pages/PostsPage.test.tsx`    | `e2e/posts.spec.ts` |
| 7. PDF                       | `pages/DocsPage.test.tsx`     | `e2e/docs.spec.ts`  |

Además, `store/slices/authSlice.test.ts` prueba el reducer de autenticación, `routes/router.test.tsx` la protección de rutas y `components/Login/LoginForm.test.tsx` la validación del formulario de login. Las rutas son relativas a `src/tests/`.

## Capturas

### Inicio de sesión

Formulario de inicio de sesión.

![Formulario de inicio de sesión](screenshots/login.png)

Validación de campos vacíos.

![Validación de campos vacíos](screenshots/login-validation.png)

Credenciales incorrectas.

![Credenciales incorrectas](screenshots/login-invalid-credentials.png)

### Tabla de publicaciones

Primera página de la tabla, con la barra de búsqueda y filtros.

![Tabla de publicaciones](screenshots/posts-table.png)

### Búsqueda

Búsqueda con resultados.

![Búsqueda con resultados](screenshots/search-results.png)

Búsqueda sin resultados.

![Búsqueda sin resultados](screenshots/search-no-results.png)

### Filtro por usuario

Búsqueda de usuarios en el filtro.

![Búsqueda de usuarios](screenshots/user-filter-search.png)

Publicaciones de un usuario.

![Filtro por usuario aplicado](screenshots/user-filter-applied.png)

### Filtro por tag

Búsqueda de tags en el filtro.

![Búsqueda de tags](screenshots/tag-filter-search.png)

Publicaciones con un tag.

![Filtro por tag aplicado](screenshots/tag-filter-applied.png)

### Paginación

Tabla con 50 filas por página.

![Paginación con 50 filas](screenshots/pagination-50-rows.png)

Última página con 50 filas por página.

![Página 5 de la tabla](screenshots/pagination-page-5.png)

### Detalle de publicación

![Detalle de publicación](screenshots/post-details.png)

### Crear, editar y eliminar

Formulario de nueva publicación.

![Nueva publicación](screenshots/post-create.png)

Formulario de edición.

![Edición de publicación](screenshots/post-edit.png)

Publicación editada en la tabla, con el título y el tag nuevos.

![Publicación editada en la tabla](screenshots/post-edited-in-table.png)

Confirmación antes de eliminar.

![Confirmación de eliminación](screenshots/post-delete-confirmation.png)

### Visor de PDF

Primera página al 100 %.

![Visor de PDF](screenshots/pdf-viewer.png)

Zoom al 200 %.

![Zoom al 200 %](screenshots/pdf-zoom-200.png)

Última página.

![Última página del PDF](screenshots/pdf-last-page.png)

Descarga del archivo.

![Descarga del PDF](screenshots/pdf-download.png)
