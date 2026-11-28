function calculateRepeated(draws) {
  const totalComparisons = Math.max(draws.length - 1, 0);

  let comparisonsWithRepeats = 0;
  let totalRepeatedNumbers = 0;

  const repeatFrequency = new Map();
  const repeatedDraws = [];

  for (let i = 0; i < draws.length - 1; i++) {
    const currentDraw = draws[i];
    const previousDraw = draws[i + 1];

    const previousNumbers = new Set(previousDraw.numbers);

    const repeatedNumbers = currentDraw.numbers
      .filter((number) => previousNumbers.has(number))
      .sort((a, b) => a - b);

    if (repeatedNumbers.length > 0) {
      comparisonsWithRepeats++;
    }

    totalRepeatedNumbers += repeatedNumbers.length;

    for (const number of repeatedNumbers) {
      repeatFrequency.set(number, (repeatFrequency.get(number) || 0) + 1);
    }

    repeatedDraws.push({
      fromDate: previousDraw.date,
      toDate: currentDraw.date,
      repeatedNumbers,
      count: repeatedNumbers.length,
    });
  }

  const mostRepeatedNumbers = Array.from(
    repeatFrequency,
    ([number, count]) => ({ number, count }),
  ).sort((a, b) => b.count - a.count || a.number - b.number);

  return {
    totalDraws: draws.length,
    totalComparisons,
    comparisonsWithRepeats,
    comparisonsWithoutRepeats: totalComparisons - comparisonsWithRepeats,
    repeatPercentage:
      totalComparisons > 0
        ? Number(((comparisonsWithRepeats / totalComparisons) * 100).toFixed(2))
        : 0,
    totalRepeatedNumbers,
    averageRepeatedNumbers:
      totalComparisons > 0
        ? Number((totalRepeatedNumbers / totalComparisons).toFixed(2))
        : 0,
    mostRepeatedNumbers,
    repeatedDraws,
  };
}

module.exports = {
  calculateRepeated,
};
