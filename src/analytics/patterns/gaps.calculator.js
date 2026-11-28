function calculateGaps(draws) {
  const gapFrequency = new Map();

  let totalGaps = 0;
  let totalGapValue = 0;

  const drawGaps = [];

  for (const draw of draws) {
    const numbers = [...draw.numbers].sort((a, b) => a - b);
    const gaps = [];

    for (let i = 0; i < numbers.length - 1; i++) {
      const gap = numbers[i + 1] - numbers[i];

      gaps.push(gap);

      gapFrequency.set(gap, (gapFrequency.get(gap) || 0) + 1);

      totalGaps++;
      totalGapValue += gap;
    }

    drawGaps.push({
      date: draw.date,
      numbers,
      gaps,
      smallestGap: gaps.length ? Math.min(...gaps) : null,
      largestGap: gaps.length ? Math.max(...gaps) : null,
      averageGap: gaps.length
        ? Number(
            (gaps.reduce((sum, gap) => sum + gap, 0) / gaps.length).toFixed(2),
          )
        : 0,
    });
  }

  const frequency = Array.from(gapFrequency, ([gap, count]) => ({
    gap,
    count,
  })).sort((a, b) => b.count - a.count || a.gap - b.gap);

  const highestCount = frequency.length ? frequency[0].count : 0;
  const lowestCount = frequency.length
    ? frequency[frequency.length - 1].count
    : 0;

  return {
    totalDraws: draws.length,
    totalGaps,
    averageGap: totalGaps ? Number((totalGapValue / totalGaps).toFixed(2)) : 0,
    smallestGap: frequency.length
      ? Math.min(...frequency.map((item) => item.gap))
      : null,
    largestGap: frequency.length
      ? Math.max(...frequency.map((item) => item.gap))
      : null,
    mostCommonGaps: frequency.filter((item) => item.count === highestCount),
    leastCommonGaps: frequency.filter((item) => item.count === lowestCount),
    frequency,
    drawGaps,
  };
}

module.exports = {
  calculateGaps,
};
