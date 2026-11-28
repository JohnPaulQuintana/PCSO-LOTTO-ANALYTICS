let cache = {
  data: null,
  expiresAt: 0,
};

function getCache() {
  if (Date.now() > cache.expiresAt) {
    return null;
  }

  return cache.data;
}

function setCache(data, ttl) {
  cache = {
    data,
    expiresAt: Date.now() + ttl,
  };
}

module.exports = {
  getCache,
  setCache,
};
