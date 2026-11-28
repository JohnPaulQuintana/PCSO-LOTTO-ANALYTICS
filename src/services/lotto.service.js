const { fetchUltraLotto } = require("./sources/lottoTayo.service");
const normalizeDraw = require("../utils/normalizeDraw");
const cache = require("../cache/lotto.cache");

const TTL = Number(process.env.CACHE_TTL) || 3600000;

async function getUltraLottoDraws(forceRefresh = false) {
  if (!forceRefresh) {
    const cached = cache.getCache();
    if (cached) return cached;
  }

  const response = await fetchUltraLotto();

  const draws = response.draws
    .map((draw) => normalizeDraw(draw, response.source))
    .filter(Boolean);

  const uniqueDraws = [
    ...new Map(draws.map((draw) => [draw.date, draw])).values(),
  ].sort((a, b) => b.date.localeCompare(a.date));

  const result = {
    game: "ULTRA_6_58",
    source: response.source,
    sourceUpdatedAt: response.updatedAt,
    totalDraws: uniqueDraws.length,
    draws: uniqueDraws,
  };

  cache.setCache(result, TTL);

  return result;
}

module.exports = {
  getUltraLottoDraws,
};
