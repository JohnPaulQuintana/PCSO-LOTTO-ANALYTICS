const {
  getAllResults,
  getResultsByGame,
} = require("../services/results.service");

function isValidDate(value) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return false;
  }

  const date = new Date(`${value}T00:00:00.000Z`);

  return (
    !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value
  );
}

async function getAllResultsController(req, res, next) {
  try {
    const results = await getAllResults();

    return res.status(200).json({
      success: true,
      data: results,
    });
  } catch (error) {
    next(error);
  }
}

async function getResultsByGameController(req, res, next) {
  try {
    const { game } = req.params;
    const { from, to } = req.query;

    const page = Number(req.query.page ?? 1);
    const limit = Number(req.query.limit ?? 20);

    if (!Number.isInteger(page) || page < 1) {
      return res.status(400).json({
        success: false,
        message: "Page must be a positive integer.",
      });
    }

    if (!Number.isInteger(limit) || limit < 1 || limit > 100) {
      return res.status(400).json({
        success: false,
        message: "Limit must be an integer between 1 and 100.",
      });
    }

    if (from && !isValidDate(from)) {
      return res.status(400).json({
        success: false,
        message: "Invalid 'from' date. Use YYYY-MM-DD.",
      });
    }

    if (to && !isValidDate(to)) {
      return res.status(400).json({
        success: false,
        message: "Invalid 'to' date. Use YYYY-MM-DD.",
      });
    }

    if (from && to && from > to) {
      return res.status(400).json({
        success: false,
        message: "'from' date cannot be later than 'to' date.",
      });
    }

    const results = await getResultsByGame(game, {
      from,
      to,
      page,
      limit,
    });

    if (!results) {
      return res.status(404).json({
        success: false,
        message: `Game '${game}' was not found.`,
      });
    }

    return res.status(200).json({
      success: true,
      data: results,
    });
  } catch (error) {
    next(error);
  }
}

module.exports = {
  getAllResultsController,
  getResultsByGameController,
};
