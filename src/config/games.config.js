const GAMES = {
  ULTRA_6_58: {
    name: "Ultra Lotto 6/58",
    slug: "6-58",
    type: "combination",
    pickCount: 6,
    minNumber: 1,
    maxNumber: 58,
  },

  GRAND_6_55: {
    name: "Grand Lotto 6/55",
    slug: "6-55",
    type: "combination",
    pickCount: 6,
    minNumber: 1,
    maxNumber: 55,
  },

  SUPER_6_49: {
    name: "Super Lotto 6/49",
    slug: "6-49",
    type: "combination",
    pickCount: 6,
    minNumber: 1,
    maxNumber: 49,
  },

  MEGA_6_45: {
    name: "Mega Lotto 6/45",
    slug: "6-45",
    type: "combination",
    pickCount: 6,
    minNumber: 1,
    maxNumber: 45,
  },

  LOTTO_6_42: {
    name: "Lotto 6/42",
    slug: "6-42",
    type: "combination",
    pickCount: 6,
    minNumber: 1,
    maxNumber: 42,
  },

  FOUR_D: {
    name: "4D Lotto",
    slug: "4d",
    type: "digit",
    digitCount: 4,
  },

  SIX_D: {
    name: "6D Lotto",
    slug: "6d",
    type: "digit",
    digitCount: 6,
  },

  THREE_D: {
    name: "3D Lotto",
    slug: "3d",
    sourceSlug: "swertres",
    type: "digit",
    digitCount: 3,
  },

  TWO_D: {
    name: "2D Lotto",
    slug: "2d",
    sourceSlug: "ez2",
    type: "combination",
    pickCount: 2,
    minNumber: 1,
    maxNumber: 31,
    allowDuplicates: true,
    preserveOrder: true,
  },
};

module.exports = { GAMES };
