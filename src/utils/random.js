function createSeededRandom(seed = 12345) {
  if (!Number.isInteger(seed)) {
    throw new Error("Random seed must be an integer.");
  }

  let state = seed >>> 0;

  return function random() {
    state += 0x6d2b79f5;

    let value = state;

    value = Math.imul(value ^ (value >>> 15), value | 1);
    value ^= value + Math.imul(value ^ (value >>> 7), value | 61);

    return ((value ^ (value >>> 14)) >>> 0) / 4294967296;
  };
}

module.exports = {
  createSeededRandom,
};
