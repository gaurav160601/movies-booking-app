const express = require("express");
const bookingController = require("../controllers/bookings.controller");
const router = express.Router();

const auth = require("../middleware/auth.middleware");



router.post("/", auth, bookingController.createBooking);
router.get("/history/:user_id", auth, bookingController.getBookingHistory);

module.exports = router;
