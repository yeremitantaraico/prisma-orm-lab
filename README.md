<p align="center">
  <svg viewBox="0 0 256 310" width="128" height="155" preserveAspectRatio="xMidYMid" role="img" aria-label="Prisma ORM">
    <path fill="#2D3748" d="M254.313 235.519L148 9.749A17.063 17.063 0 00133.473.037a16.87 16.87 0 00-15.533 8.052L2.633 194.848a17.465 17.465 0 00.193 18.747L59.2 300.896a18.13 18.13 0 0020.363 7.489l163.599-48.392a17.929 17.929 0 0011.26-9.722 17.542 17.542 0 00-.101-14.76l-.008.008zm-23.802 9.683l-138.823 41.05c-4.235 1.26-8.3-2.411-7.419-6.685l49.598-237.484c.927-4.443 7.063-5.147 9.003-1.035l91.814 194.973a6.63 6.63 0 01-4.18 9.18h.007z"/>
  </svg>
</p>

<h1 align="center">Primera ORM Lab</h1>

<p align="center">
  Proyecto de demostración que implementa <strong>Prisma ORM</strong> como capa de acceso a datos, con operaciones <strong>CRUD</strong> sobre una base relacional. Backend Express conectado a PostgreSQL (o SQLite en demo local) y exploración visual con Prisma Studio.
</p>

<p align="center">
  <a href="https://github.com/yeremitantaraico/prisma-orm-lab">
    <img src="https://img.shields.io/badge/repo-prisma--orm--lab-181717?style=flat&logo=github&logoColor=white" alt="Repositorio" />
  </a>
  <img src="https://img.shields.io/badge/runtime-Node.js%2020+-339933?style=flat&logo=node.js&logoColor=white" alt="Node.js" />
  <img src="https://img.shields.io/badge/language-TypeScript-3178C6?style=flat&logo=typescript&logoColor=white" alt="TypeScript" />
  <img src="https://img.shields.io/badge/backend-Express%205-000000?style=flat&logo=express&logoColor=white" alt="Express" />
  <img src="https://img.shields.io/badge/ORM-Prisma%206-2D3748?style=flat&logo=prisma&logoColor=white" alt="Prisma" />
  <img src="https://img.shields.io/badge/database-PostgreSQL-4169E1?style=flat&logo=postgresql&logoColor=white" alt="PostgreSQL" />
  <img src="https://img.shields.io/badge/demo-SQLite-003B57?style=flat&logo=sqlite&logoColor=white" alt="SQLite demo" />
  <img src="https://img.shields.io/badge/package_manager-pnpm-F69220?style=flat&logo=pnpm&logoColor=white" alt="pnpm" />
  <img src="https://img.shields.io/badge/API-REST-009688?style=flat" alt="REST API" />
</p>

<p align="center">
  <img src="https://visitor-badge.laobi.icu/badge?page_id=yeremitantaraico.prisma-orm-lab" alt="Visitas al repositorio" />
</p>

---

## Vista previa — Prisma Studio

Interfaz visual para inspeccionar y editar registros (modelos, relaciones y datos de ejemplo):

![Prisma Studio — modelos Game, Studio, Launch y relaciones](img/Screenshot_2.webp)


---

## Arquitectura

![Prisma Studio — Arquitectura](img/Architecture.webp)



| Capa | Tecnología | Rol |
|------|------------|-----|
| API REST | Express 5 | Endpoints de consulta (games, studios, launches…) |
| ORM | Prisma 6 | Modelos, migraciones/push, tipado TypeScript |
| BD demo | SQLite (`prisma/dev.db`) | Datos de ejemplo listos con `pnpm db:setup` |
| BD producción / lab | PostgreSQL | Cambiar `provider` y `DATABASE_URL` en `schema.prisma` y `.env` |
| Herramienta visual | Prisma Studio | CRUD visual sobre la misma base de datos |

---

## Modelo de datos (demo)

Catálogo con relaciones normalizadas:

| Modelo | Descripción |
|--------|-------------|
| `Studio` | Desarrolladoras (FromSoftware, Nintendo EPD, etc.) |
| `Platform` | PS5, Xbox Series, Nintendo Switch, PC |
| `Genre` | Géneros (Action RPG, Open World, Roguelike…) |
| `Game` | Títulos con metascore, PEGI, fecha de lanzamiento |
| `Launch` | Lanzamientos por región, edición y precio |
| `GameGenre` / `GamePlatform` | Tablas puente N:M |

Datos de ejemplo: *Elden Ring*, *Zelda: Tears of the Kingdom*, *GTA V*, *Hades*, *Cyberpunk 2077*.

---

## Requisitos

- [Node.js](https://nodejs.org/) 20+
- [pnpm](https://pnpm.io/) 9+


---

## Instalación y puesta en marcha

```bash
git clone https://github.com/yeremitantaraico/prisma-orm-lab.git
cd prisma-orm-lab
cp .env.example .env
pnpm install
pnpm db:setup
```

| Comando | Descripción |
|---------|-------------|
| `pnpm db:setup` | Crea el esquema y carga datos de prueba (`db push` + `seed`) |
| `pnpm dev` | API en modo desarrollo (hot reload) |
| `pnpm studio` | Prisma Studio (otra terminal) |
| `pnpm db:generate` | Regenera el cliente Prisma |
| `pnpm db:seed` | Vuelve a cargar datos de ejemplo |

> [!NOTE]
> Por defecto, `.env.example` usa SQLite: `DATABASE_URL="file:./prisma/dev.db"`. Ideal para el laboratorio local y para subir el repo sin credenciales.

### Usar PostgreSQL

1. En `prisma/schema.prisma`, cambia el datasource:

```prisma
datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
}
```

2. En `.env`, define tu conexión:

```env
DATABASE_URL="postgresql://USER:PASSWORD@HOST:5432/DATABASE?schema=public"
```

3. Ejecuta:

```bash
pnpm db:push
pnpm db:seed
pnpm db:generate
```

---

## Variables de entorno

| Variable | Descripción | Ejemplo |
|----------|-------------|---------|
| `DATABASE_URL` | URL de conexión Prisma | `file:./prisma/dev.db` o `postgresql://…` |
| `PORT` | Puerto de la API Express | `3000` |
| `PRISMA_STUDIO_PORT` | Puerto de Prisma Studio | `5556` |

---

## API REST

Base: `http://localhost:3000` (o el valor de `PORT`).

| Método | Ruta | Descripción |
|--------|------|-------------|
| `GET` | `/health` | Estado de conexión a la base de datos |
| `GET` | `/api/stats` | Conteos por tabla |
| `GET` | `/api/studios` | Listado de estudios |
| `GET` | `/api/studios/:id` | Estudio con sus juegos |
| `GET` | `/api/platforms` | Plataformas |
| `GET` | `/api/genres` | Géneros |
| `GET` | `/api/games` | Juegos (`?q=`, `?genre=`, `?platform=`, `?studioId=`) |
| `GET` | `/api/games/:id` | Detalle de un juego |
| `GET` | `/api/games/slug/:slug` | Juego por slug (`elden-ring`) |
| `GET` | `/api/launches` | Lanzamientos (`?platform=`, `?region=`, `?upcoming=true`) |
| `GET` | `/api/launches/:id` | Detalle de un lanzamiento |

Ejemplo:

```bash
curl http://localhost:3000/api/stats
curl http://localhost:3000/api/games/slug/elden-ring
```

> [!TIP]
> Abre `http://localhost:3000/` para ver el índice de endpoints en JSON.

---

## Estructura del proyecto

```text
prisma/
  schema.prisma    # Modelos y relaciones
  seed.ts          # Datos de demostración
src/
  index.ts         # API Express
  lib/prisma.ts    # Cliente Prisma singleton
img/
  prisma-logo.svg    # Símbolo Prisma (mismo path que en el README)
  Screenshot_2.png   # Captura de Prisma Studio
```

---
