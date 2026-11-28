function calculateConsecutive(draws) {
  let drawsWithConsecutive = 0;
  let totalConsecutivePairs = 0;

  const pairFrequency = new Map();

  for (const draw of draws) {
    const numbers = [...draw.numbers].sort((a, b) => a - b);
    const consecutivePairs = [];

    for (let i = 0; i < numbers.length - 1; i++) {
      if (numbers[i + 1] - numbers[i] === 1) {
        const pair = [numbers[i], numbers[i + 1]];

        consecutivePairs.push(pair);

        const key = pair.join("-");

        pairFrequency.set(key, (pairFrequency.get(key) || 0) + 1);
      }
    }

    if (consecutivePairs.length > 0) {
      drawsWithConsecutive++;
    }

    totalConsecutivePairs += consecutivePairs.length;
  }

  const mostCommonPairs = Array.from(pairFrequency, ([pair, count]) => ({
    pair: pair.split("-").map(Number),
    count,
  })).sort((a, b) => b.count - a.count);

  return {
    totalDraws: draws.length,
    drawsWithConsecutive,
    drawsWithoutConsecutive: draws.length - drawsWithConsecutive,
    consecutiveDrawPercentage:
      draws.length > 0
        ? Number(((drawsWithConsecutive / draws.length) * 100).toFixed(2))
        : 0,
    totalConsecutivePairs,
    mostCommonPairs,
  };
}

module.exports = {
  calculateConsecutive,
};
