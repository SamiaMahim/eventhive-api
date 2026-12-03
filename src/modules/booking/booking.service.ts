import { pool } from "../../config/db.js";
import AppError from "../../utils/AppError.js";
import withTransaction from "../../utils/withTransaction.js";
import type { CreateBookingPayload } from "./booking.validation.js";

const BOOKING_COLUMNS = `id, event_id, attendee_id, tickets_booked, total_price, status, created_at, updated_at`;

const createBooking = async (payload: CreateBookingPayload, userId: number) => {
  const { event_id, tickets_booked } = payload;

  return withTransaction(async (client) => {
    const found = await client.query(
      `SELECT id, organizer_id, available_seats, price, date <= NOW() AS has_started
       FROM events WHERE id = $1 FOR UPDATE`,
      [event_id],
    );
    const event = found.rows[0];

    if (!event) {
      throw new AppError(404, "Event not found");
    }
    if (event.organizer_id === userId) {
      throw new AppError(403, "Organizers cannot book tickets for their own events");
    }
    if (event.has_started) {
      throw new AppError(400, "Cannot book tickets for an event that has already passed");
    }
    if (event.available_seats < tickets_booked) {
      throw new AppError(400, "Insufficient available seats for this event");
    }

    await client.query(
      `UPDATE events SET available_seats = available_seats - $1, updated_at = NOW() WHERE id = $2`,
      [tickets_booked, event_id],
    );

    const result = await client.query(
      `INSERT INTO bookings (event_id, attendee_id, tickets_booked, total_price, status)
       VALUES ($1, $2, $3, $4::numeric * $5::int, 'confirmed')
       RETURNING ${BOOKING_COLUMNS}`,
      [event_id, userId, tickets_booked, event.price, tickets_booked],
    );

    return result.rows[0];
  });
};

const getMyBookings = async (userId: number) => {
  const result = await pool.query(
    `SELECT b.id, b.tickets_booked, b.total_price, b.status, b.created_at,
            e.id AS event_id, e.title AS event_title, e.date AS event_date, e.location AS event_location
     FROM bookings b
     JOIN events e ON e.id = b.event_id
     WHERE b.attendee_id = $1
     ORDER BY b.created_at DESC, b.id DESC`,
    [userId],
  );

  return result.rows.map((row) => ({
    id: row.id,
    event: {
      id: row.event_id,
      title: row.event_title,
      date: row.event_date,
      location: row.event_location,
    },
    tickets_booked: row.tickets_booked,
    total_price: row.total_price,
    status: row.status,
    created_at: row.created_at,
  }));
};

const cancelBooking = async (bookingId: number, userId: number) => {
  return withTransaction(async (client) => {
    const found = await client.query(
      `SELECT id, event_id, attendee_id, tickets_booked, status FROM bookings WHERE id = $1 FOR UPDATE`,
      [bookingId],
    );
    const booking = found.rows[0];

    if (!booking) {
      throw new AppError(404, "Booking not found");
    }
    if (booking.attendee_id !== userId) {
      throw new AppError(403, "You are not allowed to cancel this booking");
    }
    if (booking.status === "cancelled") {
      throw new AppError(409, "Booking is already cancelled");
    }

    const eventResult = await client.query(
      `SELECT date <= NOW() AS has_started FROM events WHERE id = $1 FOR UPDATE`,
      [booking.event_id],
    );
    if (eventResult.rows[0]?.has_started) {
      throw new AppError(400, "Cannot cancel a booking after the event has started");
    }

    await client.query(
      `UPDATE events SET available_seats = available_seats + $1, updated_at = NOW() WHERE id = $2`,
      [booking.tickets_booked, booking.event_id],
    );

    const result = await client.query(
      `UPDATE bookings SET status = 'cancelled', updated_at = NOW()
       WHERE id = $1
       RETURNING ${BOOKING_COLUMNS}`,
      [bookingId],
    );

    return result.rows[0];
  });
};

export const bookingService = {
  createBooking,
  getMyBookings,
  cancelBooking,
};
