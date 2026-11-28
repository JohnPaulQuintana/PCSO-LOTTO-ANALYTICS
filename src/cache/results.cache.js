const CACHE_TTL = Number(process.env.CACHE_TTL) || 3600000;

let cachedResults = null;
let expiresAt = null;

function getCachedResults() {
  if (!cachedResults || !expiresAt) {
    return null;
  }

  if (Date.now() >= expiresAt) {
    clearCachedResults();
    return null;
  }

  return cachedResults;
}

function setCachedResults(data) {
  cachedResults = data;
  expiresAt = Date.now() + CACHE_TTL;

  return cachedResults;
}

function clearCachedResults() {
  cachedResults = null;
  expiresAt = null;
}

function getCacheInfo() {
  const isCached = getCachedResults() !== null;

  return {
    isCached,
    expiresAt: isCached ? new Date(expiresAt).toISOString() : null,
    ttl: CACHE_TTL,
    remainingTime: isCached ? Math.max(0, expiresAt - Date.now()) : 0,
  };
}

module.exports = {
  getCachedResults,
  setCachedResults,
  clearCachedResults,
  getCacheInfo,
};
