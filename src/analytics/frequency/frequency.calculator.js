function calculateFrequency(draws, game) {
  const maxNumber = game.maxNumber;
  const totalDraws = draws.length;

  const frequencyMap = new Map();

  // Initialize every possible number, including numbers never drawn.
  for (let number = game.minNumber; number <= maxNumber; number++) {
    frequencyMap.set(number, 0);
  }

  // Count appearances across historical draws.
  for (const draw of draws) {
    for (const number of draw.numbers) {
      if (frequencyMap.has(number)) {
        frequencyMap.set(number, frequencyMap.get(number) + 1);
      }
    }
  }

  // Convert counts into a sorted frequency list.
  const frequency = Array.from(frequencyMap, ([number, count]) => ({
    number,
    count,
    percentage:
      totalDraws > 0 ? Number(((count / totalDraws) * 100).toFixed(2)) : 0,
  })).sort((a, b) => b.count - a.count || a.number - b.number);

  const highestCount = frequency.length ? frequency[0].count : 0;

  const lowestCount = frequency.length
    ? frequency[frequency.length - 1].count
    : 0;

  return {
    totalDraws,
    totalNumbers: frequency.length,
    frequency,
    mostFrequent: frequency.filter((item) => item.count === highestCount),
    leastFrequent: frequency.filter((item) => item.count === lowestCount),
    neverDrawn: frequency.filter((item) => item.count === 0),
  };
}

module.exports = { calculateFrequency };
