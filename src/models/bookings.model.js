const db = require("../config/db");

const createBooking = async ({ user_id, show_id, seat_ids }) => {
  const connection = await db.promise().getConnection();
  try {
    await connection.beginTransaction();

    const placeholders = seat_ids.map(() => "?").join(", ");
          



    // Lock seats
    const [seats] = await connection.query(
      `
      SELECT
        seats.seat_id,
        seats.seat_number,
        seats.seat_price,
        show_seats_mapping.show_seat_status
      FROM show_seats_mapping
      JOIN seats ON show_seats_mapping.seat_id = seats.seat_id
      WHERE show_seats_mapping.show_id = ?
        AND show_seats_mapping.seat_id IN (${placeholders})
      FOR UPDATE
      `,
      [show_id, ...seat_ids]
    );

    if (seats.length !== seat_ids.length) {
      await connection.rollback();
      return { ok: false, reason: "invalid_seat" };
    }

    const alreadyBooked = seats.find(
      s => s.show_seat_status !== "available"
    );
    if (alreadyBooked) {
      await connection.rollback();
      return { ok: false, reason: "not_available" };
    }

    const totalAmount = seats.reduce(
      (sum, seat) => sum + Number(seat.seat_price),
      0
    );

    // Create booking
    const [bookingResult] = await connection.execute(
      `
      INSERT INTO bookings
      (user_id, show_id, booking_status, booking_amount)
      VALUES (?, ?, 'booked', ?)
      `,
      [user_id, show_id, totalAmount]
    );
    const bookingId = bookingResult.insertId;

    // Update seat status
    await connection.execute(
      `
      UPDATE show_seats_mapping
      SET show_seat_status = 'booked', updated_at = NOW()
      WHERE show_seats_mapping.show_id = ?
        AND show_seats_mapping.seat_id IN (${placeholders})
      `,
      [show_id, ...seat_ids]
    );

    // Insert booking seats
    const seatValues = seats.map(seat => [bookingId, seat.seat_id, seat.seat_number]);

    await connection.query(
      `
      INSERT INTO booking_seats (booking_id, seat_id, seat_number)
      VALUES ?
      `,
      [seatValues]
    );

    await connection.commit();
    return { ok: true, bookingId, totalAmount };
  } catch (err) {
    await connection.rollback();
    throw err;
  } finally {
    connection.release();
  }
};

const getBookingHistory = async (user_id) => {
  const sql = `
    SELECT
      bookings.booking_id,
      bookings.booked_at,
      bookings.booking_amount,
      bookings.booking_status,
      movies.title AS movie_title,
      shows.show_time,
      GROUP_CONCAT(booking_seats.seat_number ORDER BY booking_seats.seat_number) AS seats
    FROM bookings
    JOIN shows ON bookings.show_id = shows.show_id
    JOIN movies ON shows.movie_id = movies.id
    JOIN booking_seats ON bookings.booking_id = booking_seats.booking_id
    WHERE bookings.user_id = ?
    GROUP BY bookings.booking_id
    ORDER BY bookings.booked_at DESC
  `;
  const [rows] = await db.promise().query(sql, [user_id]);
  return rows;
};

module.exports = {
  createBooking,
 getBookingHistory
};
