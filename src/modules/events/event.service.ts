import { pool } from "../../db";
import AppError from "../../utils/AppError";
import type { IEvent } from "./event.interface";

const createEventInDB = async (payload: IEvent, organizerId: number) => {
  const { title, description, category, date, location, total_seats, price } = payload;

  if (
    !title ||
    !description ||
    !category ||
    !date ||
    !location ||
    total_seats === undefined ||
    price === undefined
  ) {
    throw AppError(400, "title, description, category, date, location, total_seats and price are required");
  }
  if (total_seats <= 0) {
    throw AppError(400, "total_seats must be greater than 0");
  }
  if (price < 0) {
    throw AppError(400, "price must be 0 or greater");
  }
  if (isNaN(new Date(date).getTime())) {
    throw AppError(400, "date is invalid");
  }

  const result = await pool.query(
    `INSERT INTO events (title, description, category, date, location, total_seats, available_seats, price, organizer_id)
     VALUES ($1, $2, $3, $4, $5, $6, $6, $7, $8)
     RETURNING *`,
    [title, description, category, date, location, total_seats, price, organizerId],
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

  const result = await pool.query(`SELECT * FROM events ORDER BY created_at DESC`);
  return result.rows;
};

export const eventService = {
  createEventInDB,
  getAllEventsFromDB,
};
