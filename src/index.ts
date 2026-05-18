import "dotenv/config";
import cors from "cors";
import express from "express";
import { prisma } from "./lib/prisma.js";

const app = express();
const port = Number(process.env.PORT ?? 3000);
const studioPort = process.env.PRISMA_STUDIO_PORT ?? "5555";

app.use(cors());
app.use(express.json());

function parseLimit(raw: unknown, fallback = 20, max = 100) {
  return Math.min(Math.max(Number(raw) || fallback, 1), max);
}

function parseId(raw: string, res: express.Response) {
  const id = Number(raw);
  if (!Number.isFinite(id)) {
    res.status(400).json({ error: "Invalid id" });
    return null;
  }
  return id;
}

const gameInclude = {
  studio: { select: { id: true, name: true, country: true } },
  genres: { include: { genre: true } },
  platforms: { include: { platform: true } },
  launches: {
    include: { platform: { select: { id: true, name: true, slug: true } } },
    orderBy: { launchDate: "asc" as const },
  },
};

app.get("/", (_req, res) => {
  res.json({
    ok: true,
    message: "Game Catalog API (Prisma demo)",
    studio: `http://localhost:${studioPort} (run pnpm studio in another terminal)`,
    endpoints: [
      "GET /health",
      "GET /api/stats",
      "GET /api/studios",
      "GET /api/studios/:id",
      "GET /api/platforms",
      "GET /api/genres",
      "GET /api/games",
      "GET /api/games/:id",
      "GET /api/games/slug/:slug",
      "GET /api/launches",
      "GET /api/launches/:id",
    ],
  });
});

app.get("/health", async (_req, res) => {
  try {
    await prisma.$queryRaw`SELECT 1`;
    res.json({ ok: true, database: "connected" });
  } catch (err) {
    res.status(503).json({
      ok: false,
      database: "error",
      message: err instanceof Error ? err.message : "Unknown error",
    });
  }
});

app.get("/api/stats", async (_req, res) => {
  const [studios, platforms, genres, games, launches] = await Promise.all([
    prisma.studio.count(),
    prisma.platform.count(),
    prisma.genre.count(),
    prisma.game.count(),
    prisma.launch.count(),
  ]);
  res.json({ studios, platforms, genres, games, launches });
});

app.get("/api/studios", async (req, res) => {
  const take = parseLimit(req.query.limit);
  const data = await prisma.studio.findMany({
    take,
    orderBy: { name: "asc" },
    include: { _count: { select: { games: true } } },
  });
  res.json({ count: data.length, data });
});

app.get("/api/studios/:id", async (req, res) => {
  const id = parseId(req.params.id, res);
  if (id === null) return;

  const studio = await prisma.studio.findUnique({
    where: { id },
    include: {
      games: {
        orderBy: { releaseDate: "desc" },
        include: {
          genres: { include: { genre: true } },
          _count: { select: { launches: true } },
        },
      },
    },
  });

  if (!studio) {
    res.status(404).json({ error: "Studio not found" });
    return;
  }
  res.json(studio);
});

app.get("/api/platforms", async (_req, res) => {
  const data = await prisma.platform.findMany({
    orderBy: { name: "asc" },
    include: { _count: { select: { games: true, launches: true } } },
  });
  res.json({ count: data.length, data });
});

app.get("/api/genres", async (_req, res) => {
  const data = await prisma.genre.findMany({
    orderBy: { name: "asc" },
    include: { _count: { select: { games: true } } },
  });
  res.json({ count: data.length, data });
});

app.get("/api/games", async (req, res) => {
  const take = parseLimit(req.query.limit);
  const q = typeof req.query.q === "string" ? req.query.q.trim() : "";
  const genre = typeof req.query.genre === "string" ? req.query.genre.trim() : "";
  const platform =
    typeof req.query.platform === "string" ? req.query.platform.trim() : "";
  const studioId = Number(req.query.studioId);

  const data = await prisma.game.findMany({
    take,
    orderBy: { releaseDate: "desc" },
    where: {
      ...(q
        ? {
            OR: [
              { title: { contains: q } },
              { summary: { contains: q } },
              { slug: { contains: q } },
            ],
          }
        : {}),
      ...(genre ? { genres: { some: { genre: { slug: genre } } } } : {}),
      ...(platform
        ? { platforms: { some: { platform: { slug: platform } } } }
        : {}),
      ...(Number.isFinite(studioId) ? { studioId } : {}),
    },
    include: gameInclude,
  });

  res.json({ count: data.length, data });
});

app.get("/api/games/slug/:slug", async (req, res) => {
  const game = await prisma.game.findUnique({
    where: { slug: req.params.slug },
    include: gameInclude,
  });
  if (!game) {
    res.status(404).json({ error: "Game not found" });
    return;
  }
  res.json(game);
});

app.get("/api/games/:id", async (req, res) => {
  const id = parseId(req.params.id, res);
  if (id === null) return;

  const game = await prisma.game.findUnique({
    where: { id },
    include: gameInclude,
  });
  if (!game) {
    res.status(404).json({ error: "Game not found" });
    return;
  }
  res.json(game);
});

app.get("/api/launches", async (req, res) => {
  const take = parseLimit(req.query.limit);
  const platform =
    typeof req.query.platform === "string" ? req.query.platform.trim() : "";
  const region = typeof req.query.region === "string" ? req.query.region.trim() : "";
  const upcoming = req.query.upcoming === "true";
  const now = new Date();

  const data = await prisma.launch.findMany({
    take,
    orderBy: { launchDate: upcoming ? "asc" : "desc" },
    where: {
      ...(platform ? { platform: { slug: platform } } : {}),
      ...(region ? { region } : {}),
      ...(upcoming ? { launchDate: { gte: now } } : {}),
    },
    include: {
      game: { select: { id: true, title: true, slug: true, metascore: true } },
      platform: { select: { id: true, name: true, slug: true } },
    },
  });

  res.json({ count: data.length, data });
});

app.get("/api/launches/:id", async (req, res) => {
  const id = parseId(req.params.id, res);
  if (id === null) return;

  const launch = await prisma.launch.findUnique({
    where: { id },
    include: {
      game: { include: { studio: true, genres: { include: { genre: true } } } },
      platform: true,
    },
  });
  if (!launch) {
    res.status(404).json({ error: "Launch not found" });
    return;
  }
  res.json(launch);
});

const server = app.listen(port, () => {
  console.log(`[api] http://localhost:${port}`);
});

server.on("error", (err: NodeJS.ErrnoException) => {
  if (err.code === "EADDRINUSE") {
    console.error(
      `[api] Port ${port} in use. Stop the previous process (Ctrl+C) or change PORT in .env`,
    );
    process.exit(1);
  }
  throw err;
});
