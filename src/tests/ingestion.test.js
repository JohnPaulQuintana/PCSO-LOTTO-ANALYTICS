require("dotenv").config();

const { ingestAllGames } = require("../services/ingestion.service");

async function test() {
  try {
    console.log("\nStarting multi-game ingestion...\n");

    const result = await ingestAllGames();

    console.log("\nINGESTION SUMMARY");
    console.log("=================");

    console.table(result.summary);

    console.log("\nGAME REPORTS");
    console.table(result.games);

    console.log("\nLATEST IMPORTED DRAWS");

    console.table(
      result.draws.slice(0, 10).map((draw) => ({
        game: draw.game,
        date: draw.date,
        time: draw.time,
        numbers: draw.numbers.join(", "),
      })),
    );
  } catch (error) {
    console.error("Ingestion failed:", error.message);
  }
}

test();
