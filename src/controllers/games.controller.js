const { GAMES } = require("../config/games.config");

function getGamesController(req, res) {
  const games = Object.entries(GAMES).map(([key, game]) => ({
    key,
    name: game.name,
    slug: game.slug,
    type: game.type,
    pickCount: game.pickCount || null,
    minNumber: game.minNumber || null,
    maxNumber: game.maxNumber || null,
    digitCount: game.digitCount || null,
  }));

  return res.status(200).json({
    success: true,
    data: {
      totalGames: games.length,
      games,
    },
  });
}

module.exports = {
  getGamesController,
};
