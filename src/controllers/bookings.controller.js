const Booking = require("../models/bookings.model");
const { client, ensureConnected } = require("../config/redis");

const createBooking = async (req, res) => {
  try {
    const { user_id, show_id, seat_ids } = req.body;

    if (!user_id || !show_id || !Array.isArray(seat_ids) || seat_ids.length === 0) {
      return res.status(400).json({
        message: "user_id, show_id, seat_ids[] are required"
      });
    }

    // Redis lock
    await ensureConnected();
    const lockKeys = seat_ids.map(id => `lock:show:${show_id}:seat:${id}`);

    for (const key of lockKeys) {
      const locked = await client.set(key, user_id, { NX: true, EX: 120 });
      if (!locked) {
        for (const k of lockKeys) {
          await client.del(k);
        }
        return res.status(409).json({
          message: "One or more seats are locked"
        });
      }
    }

    // DB booking
    const result = await Booking.createBooking({ user_id, show_id, seat_ids });

    if (!result.ok && result.reason === "invalid_seat") {
      for (const k of lockKeys) {
        await client.del(k);
      }
      return res.status(400).json({ message: "Invalid seat id" });
    }

    if (!result.ok && result.reason === "not_available") {
      for (const k of lockKeys) {
        await client.del(k);
      }
      return res.status(409).json({ message: "Seat already booked/locked" });
    }

    // release locks
    for (const key of lockKeys) {
      await client.del(key);
    }

    res.status(201).json({
      message: "Booking successful",
      booking_id: result.bookingId,
      total_amount: result.totalAmount
    });
  } catch (err) {
    console.log(err);

    // release locks on error
    try {
      const { show_id, seat_ids } = req.body;
      if (show_id && Array.isArray(seat_ids)) {
        const lockKeys = seat_ids.map(id => `lock:show:${show_id}:seat:${id}`);
        for (const key of lockKeys) {
          await client.del(key);
        }
      }
    } catch (_) {}

    res.status(500).json({ message: "Internal Error" });
  }
};

const getBookingHistory = async (req, res) => {
  try {
    const { user_id } = req.params;
    const rows = await Booking.getBookingHistory(user_id);
    res.status(200).json(rows);
  } catch (err) {
    console.log(err);
    res.status(500).json({ message: "Internal Error" });
  }
};

module.exports = {
  createBooking,
  getBookingHistory
};
