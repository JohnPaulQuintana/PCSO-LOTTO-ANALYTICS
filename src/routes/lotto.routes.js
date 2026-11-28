const router = require("express").Router();

const controller = require("../controllers/lotto.controller");

router.get("/ultra-658", controller.getUltraLotto);
router.post("/ultra-658/refresh", controller.refreshUltraLotto);

module.exports = router;
