const { GAMES } = require("../config/games.config");

const { fetchGameResults } = require("./sources/lottoTayo.service");

const normalizeDraw = require("../utils/normalizeDraw");

async function ingestAllGames() {
  const allDraws = [];
  const gameReports = [];
  const seen = new Set();

  let totalFetched = 0;
  let totalInvalid = 0;
  let totalDuplicates = 0;

  for (const [gameKey, game] of Object.entries(GAMES)) {
    console.log(`Fetching ${game.name}...`);

    try {
      const result = await fetchGameResults(game.slug);

      totalFetched += result.draws.length;

      let imported = 0;
      let invalid = 0;
      let duplicates = 0;

      for (const rawDraw of result.draws) {
        const normalized = normalizeDraw(rawDraw, result.source, gameKey);

        if (!normalized) {
          invalid++;
          continue;
        }

        const uniqueKey = [
          normalized.game,
          normalized.date,
          normalized.time || "no-time",
        ].join("|");

        if (seen.has(uniqueKey)) {
          duplicates++;
          continue;
        }

        seen.add(uniqueKey);
        allDraws.push(normalized);
        imported++;
      }

      totalInvalid += invalid;
      totalDuplicates += duplicates;

      gameReports.push({
        game: game.name,
        status: "success",
        fetched: result.draws.length,
        imported,
        invalid,
        duplicates,
        updatedAt: result.updatedAt,
      });
    } catch (error) {
      gameReports.push({
        game: game.name,
        status: "failed",
        error: error.message,
      });
    }
  }

  return {
    source: "LOTTO_TAYO",
    fetchedAt: new Date().toISOString(),

    summary: {
      games: Object.keys(GAMES).length,
      successfulGames: gameReports.filter(
        (report) => report.status === "success",
      ).length,
      failedGames: gameReports.filter((report) => report.status === "failed")
        .length,
      totalFetched,
      totalImported: allDraws.length,
      totalInvalid,
      totalDuplicates,
    },

    games: gameReports,
    draws: allDraws,
  };
}

module.exports = {
  ingestAllGames,
};
