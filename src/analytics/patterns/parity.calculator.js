function calculateParity(draws) {
  const compositionFrequency = new Map();
  const drawCompositions = [];

  for (const draw of draws) {
    const odd = draw.numbers.filter((number) => number % 2 !== 0).length;

    const even = draw.numbers.length - odd;

    const composition = `${odd} odd / ${even} even`;

    compositionFrequency.set(
      composition,
      (compositionFrequency.get(composition) || 0) + 1,
    );

    drawCompositions.push({
      date: draw.date,
      numbers: draw.numbers,
      odd,
      even,
      composition,
    });
  }

  const frequency = Array.from(
    compositionFrequency,
    ([composition, count]) => ({
      composition,
      count,
      percentage: draws.length
        ? Number(((count / draws.length) * 100).toFixed(2))
        : 0,
    }),
  ).sort((a, b) => b.count - a.count);

  const highestCount = frequency.length ? frequency[0].count : 0;

  const lowestCount = frequency.length
    ? Math.min(...frequency.map((item) => item.count))
    : 0;

  return {
    totalDraws: draws.length,
    mostCommonCompositions: frequency.filter(
      (item) => item.count === highestCount,
    ),
    leastCommonCompositions: frequency.filter(
      (item) => item.count === lowestCount,
    ),
    frequency,
    drawCompositions,
  };
}

module.exports = {
  calculateParity,
};
