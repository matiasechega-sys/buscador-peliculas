# 🎬 Buscador de Películas

Aplicación full stack para buscar y descubrir películas, construida con
Next.js y la API de [TMDB](https://www.themoviedb.org/) (The Movie
Database). Permite explorar los títulos populares, buscar por nombre,
filtrar por género/año/orden, y —con una cuenta— guardar favoritos y
recibir recomendaciones personalizadas.

## Funcionalidades

- **Búsqueda de películas** por título, con resultados en tiempo real
  (debounce) mientras escribís.
- **Populares al entrar**: la home muestra un listado inicial sin
  necesidad de buscar nada.
- **Filtros de exploración** por género, año, orden (popularidad,
  mejor valoradas, más recientes, más antiguas).
- **Ficha de película** con sinopsis, duración, géneros, tráiler
  (YouTube) y reparto principal.
- **Autenticación de usuarios** (registro e inicio de sesión) con
  sesiones seguras basadas en cookies httpOnly.
- **Favoritos por usuario**: cada cuenta guarda su propia lista,
  disponible en `/favoritos`.
- **Recomendaciones personalizadas** en la home, generadas a partir de
  los favoritos guardados.

## Stack tecnológico

- [Next.js](https://nextjs.org/) (App Router) + [React](https://react.dev/)
- [TypeScript](https://www.typescriptlang.org/)
- [Tailwind CSS](https://tailwindcss.com/)
- [Prisma ORM](https://www.prisma.io/) + [PostgreSQL](https://www.postgresql.org/)
  (probado con [Neon](https://neon.tech/) como proveedor serverless)
- [TMDB API](https://developer.themoviedb.org/docs) como fuente de datos de películas
- [Zod](https://zod.dev/) para validación, [bcryptjs](https://github.com/dcodeIO/bcrypt.js) para hashing de contraseñas

## Requisitos previos

- Node.js 20 o superior
- Una base de datos PostgreSQL (por ejemplo, un proyecto gratuito en [Neon](https://neon.tech/))
- Una API key de TMDB (gratuita, ver más abajo)

## Instalación y ejecución local

1. Cloná el repositorio e instalá las dependencias:

   ```bash
   git clone <url-del-repositorio>
   cd buscador-peliculas
   npm install
   ```

   `npm install` corre automáticamente `prisma generate` (ver el script
   `postinstall` en `package.json`).

2. Copiá el archivo de variables de entorno de ejemplo y completalo
   (ver la sección [Variables de entorno](#variables-de-entorno)):

   ```bash
   cp .env.example .env
   ```

3. Aplicá las migraciones de Prisma para crear las tablas en tu base
   de datos:

   ```bash
   npx prisma migrate deploy
   ```

4. Levantá el servidor de desarrollo:

   ```bash
   npm run dev
   ```

5. Abrí [http://localhost:3000](http://localhost:3000) en el navegador.

### Otros scripts disponibles

```bash
npm run build   # build de producción
npm run start   # levanta el build de producción
npm run lint    # corre ESLint
```

## Variables de entorno

La app necesita dos variables de entorno, definidas en un archivo
`.env` en la raíz del proyecto (no se sube al repo). Hay un ejemplo
documentado en [`.env.example`](./.env.example):

| Variable        | Descripción                                                                                                                                       |
| ---------------- | -------------------------------------------------------------------------------------------------------------------------------------------------- |
| `TMDB_API_KEY`  | API key (v3 auth) de TMDB. Se obtiene gratis creando una cuenta en [themoviedb.org](https://www.themoviedb.org/) y generándola en Configuración > API. |
| `DATABASE_URL`  | Cadena de conexión a tu base PostgreSQL, por ejemplo la que provee Neon al crear un proyecto: `postgresql://usuario:contraseña@host/basededatos?sslmode=require`. |

## Estructura del proyecto

```
app/                Rutas (App Router): páginas, API routes y server actions
components/         Componentes de React (cliente y servidor)
lib/                Cliente de TMDB, cliente de Prisma, autenticación
prisma/             Esquema de base de datos y migraciones
```
