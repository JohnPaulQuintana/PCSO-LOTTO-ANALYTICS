function calculateSum(draws) {
  const sums = draws.map((draw) => ({
    date: draw.date,
    numbers: draw.numbers,
    sum: draw.numbers.reduce((total, number) => total + number, 0),
  }));

  const sumFrequency = new Map();

  for (const draw of sums) {
    sumFrequency.set(draw.sum, (sumFrequency.get(draw.sum) || 0) + 1);
  }

  const frequency = Array.from(sumFrequency, ([sum, count]) => ({
    sum,
    count,
  })).sort((a, b) => b.count - a.count || a.sum - b.sum);

  const totalDraws = sums.length;
  const totalSum = sums.reduce((total, draw) => total + draw.sum, 0);

  const highestFrequency = frequency.length ? frequency[0].count : 0;

  const lowestFrequency = frequency.length
    ? Math.min(...frequency.map((item) => item.count))
    : 0;

  return {
    totalDraws,
    averageSum: totalDraws ? Number((totalSum / totalDraws).toFixed(2)) : 0,
    lowestSum: sums.length ? Math.min(...sums.map((draw) => draw.sum)) : null,
    highestSum: sums.length ? Math.max(...sums.map((draw) => draw.sum)) : null,
    mostCommonSums: frequency.filter((item) => item.count === highestFrequency),
    leastCommonSums: frequency.filter((item) => item.count === lowestFrequency),
    frequency,
    drawSums: sums,
  };
}

module.exports = {
  calculateSum,
};
