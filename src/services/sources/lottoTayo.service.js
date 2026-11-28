
const axios = require("axios");
const { GAMES } = require("../../config/games.config");

const BASE_URL = process.env.LOTTO_TAYO_URL;

async function fetchGameResults(gameSlug) {
  if (!BASE_URL) {
    throw new Error("LOTTO_TAYO_URL is not configured");
  }

  const game = Object.values(GAMES).find(
    (item) => item.slug === gameSlug
  );

  if (!game) {
    throw new Error(`Unknown game: ${gameSlug}`);
  }

  const sourceSlug = game.sourceSlug || game.slug;

  const url = BASE_URL.replace(
    /6-58\.json$/,
    `${sourceSlug}.json`
  );

  const response = await axios.get(url, {
    timeout: 30000,
    headers: {
      Accept: "application/json",
    },
  });

  const payload = response.data;

  if (
    payload.game !== sourceSlug ||
    !Array.isArray(payload.draws)
  ) {
    throw new Error(
      `Invalid Lotto Tayo response for ${game.name}`
    );
  }

  return {
    source: "LOTTO_TAYO",
    game: game.slug,
    sourceGame: payload.game,
    updatedAt: payload.updated_at || null,
    draws: payload.draws,
  };
}

module.exports = {
  fetchGameResults,
};
