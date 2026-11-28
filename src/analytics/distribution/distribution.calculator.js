function calculateDistribution(draws, game) {
  const min = game.minNumber;
  const max = game.maxNumber;
  const totalDraws = draws.length;
  const totalNumbers = draws.reduce(
    (total, draw) => total + draw.numbers.length,
    0,
  );

  const rangeSize = (max - min + 1) / 3;

  const ranges = [
    {
      name: "Low",
      min,
      max: Math.floor(min + rangeSize) - 1,
      count: 0,
    },
    {
      name: "Middle",
      min: Math.floor(min + rangeSize),
      max: Math.floor(min + rangeSize * 2) - 1,
      count: 0,
    },
    {
      name: "High",
      min: Math.floor(min + rangeSize * 2),
      max,
      count: 0,
    },
  ];

  let odd = 0;
  let even = 0;

  for (const draw of draws) {
    for (const number of draw.numbers) {
      const range = ranges.find(
        (item) => number >= item.min && number <= item.max,
      );

      if (range) {
        range.count++;
      }

      if (number % 2 === 0) {
        even++;
      } else {
        odd++;
      }
    }
  }

  const percentage = (count) =>
    totalNumbers > 0 ? Number(((count / totalNumbers) * 100).toFixed(2)) : 0;

  return {
    totalDraws,
    totalNumbers,
    ranges: ranges.map((range) => ({
      ...range,
      percentage: percentage(range.count),
    })),
    parity: {
      odd: {
        count: odd,
        percentage: percentage(odd),
      },
      even: {
        count: even,
        percentage: percentage(even),
      },
    },
  };
}

module.exports = {
  calculateDistribution,
};
