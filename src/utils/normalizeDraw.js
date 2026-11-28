const { GAMES } = require("../config/games.config");

function normalizeDraw(draw, source, gameKey) {
  const game = GAMES[gameKey];

  if (!game) {
    throw new Error(`Unsupported game: ${gameKey}`);
  }

  if (!draw || !Array.isArray(draw.numbers)) {
    return null;
  }

  let numbers;

  if (game.type === "combination") {
    numbers = draw.numbers.map(Number);

    if (numbers.length !== game.pickCount) {
      return null;
    }

    if (!game.allowDuplicates && new Set(numbers).size !== numbers.length) {
      return null;
    }

    if (
      numbers.some(
        (n) => !Number.isInteger(n) || n < game.minNumber || n > game.maxNumber,
      )
    ) {
      return null;
    }

    if (!game.preserveOrder) {
      numbers.sort((a, b) => a - b);
    }
  } else if (game.type === "digit") {
    const rawDigits = draw.numbers.join("");

    if (!/^\d+$/.test(rawDigits) || rawDigits.length !== game.digitCount) {
      return null;
    }

    // Preserve leading zeros and digit order.
    numbers = rawDigits.split("");
  } else {
    return null;
  }

  return {
    game: gameKey,
    slug: game.slug,
    name: game.name,
    type: game.type,
    date: draw.date,
    time: draw.time || null,
    numbers,
    jackpot: draw.jackpot ?? null,
    winners: draw.winners ?? null,
    source,
    verified: false,
  };
}

module.exports = normalizeDraw;
