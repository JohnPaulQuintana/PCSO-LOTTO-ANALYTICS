require("dotenv").config();

const { GAMES } = require("../config/games.config");

const { fetchGameResults } = require("../services/sources/lottoTayo.service");

async function test() {
  console.log("\nLOTTO TAYO - GAME COVERAGE TEST\n");

  for (const [gameKey, game] of Object.entries(GAMES)) {
    try {
      const result = await fetchGameResults(game.slug);

      console.log(`SUCCESS | ${game.name} | ${result.draws.length} draws`);
    } catch (error) {
      console.log(
        `FAILED  | ${game.name} | ${error.response?.status || error.message}`,
      );
    }
  }
}

test();
