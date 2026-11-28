function calculateGaps(draws) {
  const gapFrequency = new Map();
  const drawGaps = [];

  let totalGaps = 0;
  let totalGapValue = 0;
  let smallestGap = Infinity;
  let largestGap = -Infinity;

  for (const draw of draws) {
    const numbers = [...draw.numbers].sort((a, b) => a - b);
    const gaps = [];

    for (let i = 0; i < numbers.length - 1; i++) {
      const gap = numbers[i + 1] - numbers[i];

      gaps.push(gap);

      gapFrequency.set(gap, (gapFrequency.get(gap) || 0) + 1);

      totalGaps++;
      totalGapValue += gap;

      smallestGap = Math.min(smallestGap, gap);
      largestGap = Math.max(largestGap, gap);
    }

    drawGaps.push({
      date: draw.date,
      gaps,
      averageGap:
        gaps.length > 0
          ? Number(
              (gaps.reduce((sum, gap) => sum + gap, 0) / gaps.length).toFixed(
                2,
              ),
            )
          : 0,
    });
  }

  const frequency = Array.from(gapFrequency, ([gap, count]) => ({
    gap,
    count,
    percentage:
      totalGaps > 0 ? Number(((count / totalGaps) * 100).toFixed(2)) : 0,
  })).sort((a, b) => b.count - a.count || a.gap - b.gap);

  return {
    totalDraws: draws.length,
    totalGaps,
    averageGap:
      totalGaps > 0 ? Number((totalGapValue / totalGaps).toFixed(2)) : 0,
    smallestGap: totalGaps > 0 ? smallestGap : null,
    largestGap: totalGaps > 0 ? largestGap : null,
    mostCommonGaps: frequency,
    drawGaps,
  };
}

module.exports = {
  calculateGaps,
};
