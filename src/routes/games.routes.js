const express = require("express");

const { getGamesController } = require("../controllers/games.controller");

const router = express.Router();

router.get("/", getGamesController);

module.exports = router;
