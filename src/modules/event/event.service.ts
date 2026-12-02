import { pool } from "../../db";
import AppError from "../../utils/AppError";
import type { IEvent } from "./event.interface";

const createEventInDB = async (payload: IEvent, organizerId: number) => {
  const { title, description, category, date, location, total_seats, price } =
    payload;

  const errors = [];
  if (!title) {
    errors.push({ field: "title", message: "title is required" });
  }
  if (!description) {
    errors.push({ field: "description", message: "description is required" });
  }
  if (!category) {
    errors.push({ field: "category", message: "category is required" });
  }
  if (!location) {
    errors.push({ field: "location", message: "location is required" });
  }
  if (!date) {
    errors.push({ field: "date", message: "date is required" });
  } else if (isNaN(new Date(date).getTime())) {
    errors.push({ field: "date", message: "date is invalid" });
  }
  if (total_seats === undefined) {
    errors.push({ field: "total_seats", message: "total_seats is required" });
  } else if (total_seats <= 0) {
    errors.push({ field: "total_seats", message: "Must be greater than 0" });
  }
  if (price === undefined) {
    errors.push({ field: "price", message: "price is required" });
  } else if (price < 0) {
    errors.push({ field: "price", message: "Must be 0 or greater" });
  }
  if (errors.length) {
    throw new AppError(400, "Validation Error", errors);
  }

  const result = await pool.query(
    `INSERT INTO events (title, description, category, date, location, total_seats, available_seats, price, organizer_id)
     VALUES ($1, $2, $3, $4, $5, $6, $6, $7, $8)
     RETURNING *`,
    [
      title,
      description,
      category,
      date,
      location,
      total_seats,
      price,
      organizerId,
    ],
  );
  return result.rows[0];
};

const getAllEventsFromDB = async (search?: string) => {
  if (search) {
    const result = await pool.query(
      `SELECT * FROM events
       WHERE title ILIKE $1 OR description ILIKE $1
       ORDER BY created_at DESC`,
      [`%${search}%`],
    );
    return result.rows;
  }

  const result = await pool.query(
    `SELECT * FROM events ORDER BY created_at DESC`,
  );
  return result.rows;
};

const getEventByIdFromDB = async (id: string) => {
  if (!Number.isInteger(Number(id))) {
    throw new AppError(400, "Validation Error", [
      { field: "id", message: "Invalid event id" },
    ]);
  }

  const result = await pool.query(`SELECT * FROM events WHERE id=$1`, [id]);
  if (result.rowCount === 0) {
    throw new AppError(404, "Event not found");
  }
  const event = result.rows[0];

  const organizer = await pool.query(
    `SELECT id, name, email FROM users WHERE id=$1`,
    [event.organizer_id],
  );

  return { ...event, organizer: organizer.rows[0] };
};

const findOwnEvent = async (id: string, userId: number) => {
  if (!Number.isInteger(Number(id))) {
    throw new AppError(400, "Validation Error", [
      { field: "id", message: "Invalid event id" },
    ]);
  }

  const result = await pool.query(`SELECT * FROM events WHERE id=$1`, [id]);
  if (result.rowCount === 0) {
    throw new AppError(404, "Event not found");
  }
  if (result.rows[0].organizer_id !== userId) {
    throw new AppError(403, "You can only change your own events");
  }
  return result.rows[0];
};

const updateEventInDB = async (
  id: string,
  payload: Partial<IEvent>,
  userId: number,
) => {
  const fields: (keyof IEvent)[] = [
    "title",
    "description",
    "category",
    "date",
    "location",
    "total_seats",
    "price",
  ];
  const sentFields = fields.filter((field) => payload[field] !== undefined);

  if (sentFields.length === 0) {
    throw new AppError(400, "At least one field is required to update");
  }

  const errors = [];
  if (payload.total_seats !== undefined && payload.total_seats <= 0) {
    errors.push({ field: "total_seats", message: "Must be greater than 0" });
  }
  if (payload.price !== undefined && payload.price < 0) {
    errors.push({ field: "price", message: "Must be 0 or greater" });
  }
  if (payload.date !== undefined && isNaN(new Date(payload.date).getTime())) {
    errors.push({ field: "date", message: "date is invalid" });
  }
  if (errors.length) {
    throw new AppError(400, "Validation Error", errors);
  }

  await findOwnEvent(id, userId);

  const setParts: string[] = [];
  const values: any[] = [];
  for (const field of sentFields) {
    values.push(payload[field]);
    setParts.push(`${field} = $${values.length}`);
  }

  if (payload.total_seats !== undefined) {
    const sold = await pool.query(
      `SELECT SUM(tickets_booked) AS sold
       FROM bookings WHERE event_id=$1 AND status='confirmed'`,
      [id],
    );
    const availableSeats = payload.total_seats - Number(sold.rows[0].sold);
    if (availableSeats < 0) {
      throw new AppError(
        400,
        "total_seats cannot be less than tickets already sold",
      );
    }
    values.push(availableSeats);
    setParts.push(`available_seats = $${values.length}`);
  }

  setParts.push("updated_at = CURRENT_TIMESTAMP");
  values.push(id);

  const result = await pool.query(
    `UPDATE events SET ${setParts.join(", ")} WHERE id = $${values.length} RETURNING *`,
    values,
  );
  return result.rows[0];
};

const deleteEventFromDB = async (id: string, userId: number) => {
  await findOwnEvent(id, userId);

  const confirmed = await pool.query(
    `SELECT id FROM bookings WHERE event_id=$1 AND status='confirmed' LIMIT 1`,
    [id],
  );
  if (confirmed.rowCount) {
    throw new AppError(400, "Cannot delete an event that has confirmed bookings");
  }

  await pool.query(`DELETE FROM events WHERE id=$1`, [id]);
  return null;
};

export const eventService = {
  createEventInDB,
  getAllEventsFromDB,
  getEventByIdFromDB,
  updateEventInDB,
  deleteEventFromDB,
};
