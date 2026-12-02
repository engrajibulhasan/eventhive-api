import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import config from "../../config";
import { pool } from "../../db";
import { USER_ROLE } from "../../types";
import AppError from "../../utils/AppError";
import type { loginPayload, signupPayload } from "./auth.interface";

const isEmpty = (value: unknown) =>
  value === undefined || value === null || String(value).trim() === "";

const signupUserInDB = async (payload: signupPayload) => {
  const { name, email, password, role } = payload;

  const errors = [];
  if (isEmpty(name)) {
    errors.push({ field: "name", message: "name is required" });
  }
  if (isEmpty(email)) {
    errors.push({ field: "email", message: "email is required" });
  } else if (!/^\S+@\S+\.\S+$/.test(email)) {
    errors.push({ field: "email", message: "Invalid email address" });
  }
  if (isEmpty(password)) {
    errors.push({ field: "password", message: "password is required" });
  }
  if (role !== undefined && !Object.values(USER_ROLE).includes(role)) {
    errors.push({ field: "role", message: "role must be attendee or organizer" });
  }
  if (errors.length) {
    throw new AppError(400, "Validation Error", errors);
  }

  const existing = await pool.query(`SELECT id FROM users WHERE email=$1`, [
    email,
  ]);
  if (existing.rowCount) {
    throw new AppError(409, "Email already registered");
  }

  const hashPassword = await bcrypt.hash(String(password), 10);
  const result = await pool.query(
    `INSERT INTO users (name, email, password, role)
     VALUES ($1, $2, $3, COALESCE($4, 'attendee'))
     RETURNING id, name, email, role, created_at, updated_at`,
    [name, email, hashPassword, role],
  );
  return result.rows[0];
};

const loginUserInDB = async (payload: loginPayload) => {
  const { email, password } = payload;

  const errors = [];
  if (isEmpty(email)) {
    errors.push({ field: "email", message: "email is required" });
  }
  if (isEmpty(password)) {
    errors.push({ field: "password", message: "password is required" });
  }
  if (errors.length) {
    throw new AppError(400, "Validation Error", errors);
  }

  const user = await pool.query(`SELECT * FROM users WHERE email=$1`, [email]);
  const matchPassword =
    user.rowCount !== 0 &&
    (await bcrypt.compare(String(password), user.rows[0].password));
  if (!matchPassword) {
    throw new AppError(401, "Invalid email or password");
  }

  const { id, name, role } = user.rows[0];

  const token = jwt.sign({ id, role }, config.jwt_secret, {
    expiresIn: config.jwt_expires_in,
  });

  return {
    token,
    user: { id, name, email: user.rows[0].email, role },
  };
};

export const authService = {
  signupUserInDB,
  loginUserInDB,
};
