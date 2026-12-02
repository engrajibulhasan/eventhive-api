import { pool } from "../../db";
import AppError from "../../utils/AppError";
import type { IBooking } from "./booking.interface";

const createBookingInDB = async (payload: IBooking, userId: number) => {
  const { event_id, tickets_booked } = payload;

  if (event_id === undefined || tickets_booked === undefined) {
    throw AppError(400, "event_id and tickets_booked are required");
  }
  if (!Number.isInteger(Number(event_id))) {
    throw AppError(400, "Invalid event_id");
  }
  if (!Number.isInteger(Number(tickets_booked)) || tickets_booked <= 0) {
    throw AppError(400, "tickets_booked must be a whole number greater than 0");
  }

  const eventResult = await pool.query(`SELECT * FROM events WHERE id=$1`, [
    event_id,
  ]);
  if (eventResult.rowCount === 0) {
    throw AppError(404, "Event not found");
  }
  const event = eventResult.rows[0];

  if (event.organizer_id === userId) {
    throw AppError(403, "You cannot book tickets for your own event");
  }
  if (new Date(event.date) < new Date()) {
    throw AppError(400, "This event has already taken place");
  }
  if (event.available_seats < tickets_booked) {
    throw AppError(400, "Not enough seats available");
  }

  const totalPrice = Number(event.price) * tickets_booked;

  await pool.query(
    `UPDATE events
     SET available_seats = available_seats - $1, updated_at = CURRENT_TIMESTAMP
     WHERE id=$2`,
    [tickets_booked, event_id],
  );

  const booking = await pool.query(
    `INSERT INTO bookings (event_id, attendee_id, tickets_booked, total_price)
     VALUES ($1, $2, $3, $4)
     RETURNING *`,
    [event_id, userId, tickets_booked, totalPrice],
  );
  return booking.rows[0];
};

const getMyBookingsFromDB = async (userId: number) => {
  const result = await pool.query(
    `SELECT b.id, b.tickets_booked, b.total_price, b.status, b.created_at,
            e.id AS event_id, e.title, e.date, e.location
     FROM bookings b
     JOIN events e ON e.id = b.event_id
     WHERE b.attendee_id=$1
     ORDER BY b.created_at DESC`,
    [userId],
  );

  return result.rows.map((row) => ({
    id: row.id,
    event: {
      id: row.event_id,
      title: row.title,
      date: row.date,
      location: row.location,
    },
    tickets_booked: row.tickets_booked,
    total_price: row.total_price,
    status: row.status,
    created_at: row.created_at,
  }));
};

const cancelBookingInDB = async (id: string, userId: number) => {
  if (!Number.isInteger(Number(id))) {
    throw AppError(400, "Invalid booking id");
  }

  const bookingResult = await pool.query(`SELECT * FROM bookings WHERE id=$1`, [id]);
  if (bookingResult.rowCount === 0) {
    throw AppError(404, "Booking not found");
  }
  const booking = bookingResult.rows[0];

  if (booking.attendee_id !== userId) {
    throw AppError(403, "You can only cancel your own bookings");
  }
  if (booking.status === "cancelled") {
    throw AppError(409, "Booking is already cancelled");
  }

  const eventResult = await pool.query(`SELECT date FROM events WHERE id=$1`, [booking.event_id]);
  if (new Date(eventResult.rows[0].date) < new Date()) {
    throw AppError(400, "Cannot cancel a booking after the event has started");
  }

  const result = await pool.query(
    `UPDATE bookings
     SET status = 'cancelled', updated_at = CURRENT_TIMESTAMP
     WHERE id=$1
     RETURNING *`,
    [id],
  );

  await pool.query(
    `UPDATE events
     SET available_seats = available_seats + $1, updated_at = CURRENT_TIMESTAMP
     WHERE id=$2`,
    [booking.tickets_booked, booking.event_id],
  );

  return result.rows[0];
};

export const bookingService = {
  createBookingInDB,
  getMyBookingsFromDB,
  cancelBookingInDB,
};
