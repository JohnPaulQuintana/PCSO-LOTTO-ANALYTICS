const lottoService = require("../services/lotto.service");

async function getUltraLotto(req, res, next) {
  try {
    const data = await lottoService.getUltraLottoDraws();

    res.json({
      success: true,
      data,
    });
  } catch (error) {
    next(error);
  }
}

async function refreshUltraLotto(req, res, next) {
  try {
    const data = await lottoService.getUltraLottoDraws(true);

    res.json({
      success: true,
      message: "Lotto data refreshed",
      data,
    });
  } catch (error) {
    next(error);
  }
}

module.exports = {
  getUltraLotto,
  refreshUltraLotto,
};
