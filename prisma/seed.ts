import { LaunchType, PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  await prisma.launch.deleteMany();
  await prisma.gameGenre.deleteMany();
  await prisma.gamePlatform.deleteMany();
  await prisma.game.deleteMany();
  await prisma.genre.deleteMany();
  await prisma.platform.deleteMany();
  await prisma.studio.deleteMany();

  const studios = await Promise.all([
    prisma.studio.create({
      data: {
        name: "FromSoftware",
        country: "Japan",
        founded: 1986,
        website: "https://www.fromsoftware.jp",
      },
    }),
    prisma.studio.create({
      data: {
        name: "Nintendo EPD",
        country: "Japan",
        founded: 2015,
        website: "https://www.nintendo.com",
      },
    }),
    prisma.studio.create({
      data: {
        name: "Rockstar North",
        country: "United Kingdom",
        founded: 1988,
        website: "https://www.rockstargames.com",
      },
    }),
    prisma.studio.create({
      data: {
        name: "Supergiant Games",
        country: "United States",
        founded: 2009,
        website: "https://www.supergiantgames.com",
      },
    }),
    prisma.studio.create({
      data: {
        name: "CD Projekt Red",
        country: "Poland",
        founded: 2002,
        website: "https://www.cdprojekt.com",
      },
    }),
  ]);

  const [fromSoft, nintendo, rockstar, supergiant, cdpr] = studios;

  const platforms = await Promise.all([
    prisma.platform.create({
      data: { name: "PlayStation 5", slug: "ps5", manufacturer: "Sony" },
    }),
    prisma.platform.create({
      data: { name: "Xbox Series X|S", slug: "xbox-series", manufacturer: "Microsoft" },
    }),
    prisma.platform.create({
      data: { name: "Nintendo Switch", slug: "switch", manufacturer: "Nintendo" },
    }),
    prisma.platform.create({
      data: { name: "PC", slug: "pc", manufacturer: "Various" },
    }),
  ]);

  const [ps5, xbox, switch_, pc] = platforms;

  const genres = await Promise.all([
    prisma.genre.create({ data: { name: "Action RPG", slug: "action-rpg" } }),
    prisma.genre.create({ data: { name: "Open World", slug: "open-world" } }),
    prisma.genre.create({ data: { name: "Roguelike", slug: "roguelike" } }),
    prisma.genre.create({ data: { name: "Adventure", slug: "adventure" } }),
    prisma.genre.create({ data: { name: "Sci-Fi", slug: "sci-fi" } }),
  ]);

  const [actionRpg, openWorld, roguelike, adventure, sciFi] = genres;

  const eldenRing = await prisma.game.create({
    data: {
      title: "Elden Ring",
      slug: "elden-ring",
      summary:
        "A vast fantasy action RPG directed by Hidetaka Miyazaki, set in a world co-created with George R. R. Martin.",
      releaseDate: new Date("2022-02-25"),
      metascore: 96,
      pegiRating: "16",
      studioId: fromSoft.id,
      genres: { create: [{ genreId: actionRpg.id }, { genreId: openWorld.id }] },
      platforms: {
        create: [
          { platformId: ps5.id },
          { platformId: xbox.id },
          { platformId: pc.id },
        ],
      },
    },
  });

  const zelda = await prisma.game.create({
    data: {
      title: "The Legend of Zelda: Tears of the Kingdom",
      slug: "zelda-tears-of-the-kingdom",
      summary:
        "Link explores the skies and depths of Hyrule in an open-world adventure built on the Breath of the Wild foundation.",
      releaseDate: new Date("2023-05-12"),
      metascore: 96,
      pegiRating: "12",
      studioId: nintendo.id,
      genres: { create: [{ genreId: adventure.id }, { genreId: openWorld.id }] },
      platforms: { create: [{ platformId: switch_.id }] },
    },
  });

  const gtaV = await prisma.game.create({
    data: {
      title: "Grand Theft Auto V",
      slug: "grand-theft-auto-v",
      summary:
        "Three protagonists navigate the criminal underworld of Los Santos in Rockstar's open-world blockbuster.",
      releaseDate: new Date("2013-09-17"),
      metascore: 97,
      pegiRating: "18",
      studioId: rockstar.id,
      genres: { create: [{ genreId: openWorld.id }] },
      platforms: {
        create: [
          { platformId: ps5.id },
          { platformId: xbox.id },
          { platformId: pc.id },
        ],
      },
    },
  });

  const hades = await prisma.game.create({
    data: {
      title: "Hades",
      slug: "hades",
      summary:
        "Defy the god of the dead as Zagreus in this roguelike dungeon crawler from Supergiant Games.",
      releaseDate: new Date("2020-09-17"),
      metascore: 93,
      pegiRating: "12",
      studioId: supergiant.id,
      genres: { create: [{ genreId: roguelike.id }, { genreId: actionRpg.id }] },
      platforms: {
        create: [
          { platformId: switch_.id },
          { platformId: ps5.id },
          { platformId: pc.id },
        ],
      },
    },
  });

  const cyberpunk = await prisma.game.create({
    data: {
      title: "Cyberpunk 2077",
      slug: "cyberpunk-2077",
      summary:
        "An open-world RPG set in Night City where you play V, a mercenary chasing a prototype implant.",
      releaseDate: new Date("2020-12-10"),
      metascore: 86,
      pegiRating: "18",
      studioId: cdpr.id,
      genres: { create: [{ genreId: sciFi.id }, { genreId: openWorld.id }] },
      platforms: {
        create: [
          { platformId: ps5.id },
          { platformId: xbox.id },
          { platformId: pc.id },
        ],
      },
    },
  });

  await prisma.launch.createMany({
    data: [
      {
        gameId: eldenRing.id,
        platformId: ps5.id,
        region: "GLOBAL",
        launchDate: new Date("2022-02-25"),
        launchType: LaunchType.STANDARD,
        priceUsd: 59.99,
        edition: "Standard",
      },
      {
        gameId: eldenRing.id,
        platformId: pc.id,
        region: "GLOBAL",
        launchDate: new Date("2022-02-25"),
        launchType: LaunchType.STANDARD,
        priceUsd: 59.99,
        edition: "Standard",
      },
      {
        gameId: zelda.id,
        platformId: switch_.id,
        region: "GLOBAL",
        launchDate: new Date("2023-05-12"),
        launchType: LaunchType.STANDARD,
        priceUsd: 69.99,
        edition: "Standard",
      },
      {
        gameId: zelda.id,
        platformId: switch_.id,
        region: "US",
        launchDate: new Date("2023-05-12"),
        launchType: LaunchType.STANDARD,
        priceUsd: 69.99,
        edition: "Collector's",
        notes: "Limited steelbook at select retailers.",
      },
      {
        gameId: gtaV.id,
        platformId: ps5.id,
        region: "GLOBAL",
        launchDate: new Date("2022-03-15"),
        launchType: LaunchType.REMASTER,
        priceUsd: 39.99,
        edition: "Expanded & Enhanced",
      },
      {
        gameId: hades.id,
        platformId: switch_.id,
        region: "GLOBAL",
        launchDate: new Date("2020-09-17"),
        launchType: LaunchType.STANDARD,
        priceUsd: 24.99,
        edition: "Standard",
      },
      {
        gameId: cyberpunk.id,
        platformId: pc.id,
        region: "GLOBAL",
        launchDate: new Date("2020-12-10"),
        launchType: LaunchType.STANDARD,
        priceUsd: 59.99,
        edition: "Standard",
      },
      {
        gameId: cyberpunk.id,
        platformId: ps5.id,
        region: "GLOBAL",
        launchDate: new Date("2022-02-15"),
        launchType: LaunchType.REMASTER,
        priceUsd: 49.99,
        edition: "Next-Gen",
        notes: "Phantom Liberty expansion sold separately.",
      },
    ],
  });

  console.log("Seed complete:", {
    studios: studios.length,
    platforms: platforms.length,
    genres: genres.length,
    games: 5,
    launches: 8,
  });
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
