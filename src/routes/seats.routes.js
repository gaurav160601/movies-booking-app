const express = require("express");
const seatsController = require("../controllers/seats.controller");
const router = express.Router();

router.get("/show/:showId", seatsController.getSeatsByShowId);

module.exports = router;
