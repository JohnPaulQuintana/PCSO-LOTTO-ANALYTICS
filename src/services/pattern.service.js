const { GAMES } = require("../config/games.config");
const { getAllResults } = require("./results.service");

const {
  calculateConsecutive,
} = require("../analytics/patterns/consecutive.calculator");

const {
  calculateRepeated,
} = require("../analytics/patterns/repeated.calculator");

const { calculateGaps } = require("../analytics/patterns/gaps.calculator");

const { calculateSum } = require("../analytics/patterns/sum.calculator");

const { calculateParity } = require("../analytics/patterns/parity.calculator");

const {
  calculateRangeComposition,
} = require("../analytics/patterns/rangeComposition.calculator");

async function getPatternAnalysisByGame(gameIdentifier) {
  const gameEntry = Object.entries(GAMES).find(
    ([gameKey, game]) =>
      gameKey === gameIdentifier || game.slug === gameIdentifier,
  );

  if (!gameEntry) return null;

  const [gameKey, game] = gameEntry;

  if (
    game.type !== "combination" ||
    !game.pickCount ||
    !game.minNumber ||
    !game.maxNumber
  ) {
    const error = new Error(
      `Pattern analysis is not yet supported for ${game.name}.`,
    );
    error.statusCode = 400;
    throw error;
  }

  const results = await getAllResults();

  const draws = results.draws
    .filter((draw) => draw.game === gameKey)
    .sort((a, b) => {
      const dateComparison = b.date.localeCompare(a.date);

      if (dateComparison !== 0) return dateComparison;

      return (b.time || "").localeCompare(a.time || "");
    });

  // Calculate pattern analytics.
  const consecutive = calculateConsecutive(draws);
  const repeated = calculateRepeated(draws);
  const gaps = calculateGaps(draws);
  const sum = calculateSum(draws);
  const parity = calculateParity(draws);
  const rangeComposition = calculateRangeComposition(draws, game);

  return {
    game: {
      key: gameKey,
      name: game.name,
      slug: game.slug,
      type: game.type,
    },
    source: results.source,
    fetchedAt: results.fetchedAt,

    consecutive,
    repeated,
    gaps,
    sum,
    parity,
    rangeComposition,
  };
}

module.exports = {
  getPatternAnalysisByGame,
};
