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

  if (isEmpty(name)) {
    throw AppError(400, "name is required");
  }
  if (isEmpty(email)) {
    throw AppError(400, "email is required");
  }
  if (isEmpty(password)) {
    throw AppError(400, "password is required");
  }
  if (!/^\S+@\S+\.\S+$/.test(email)) {
    throw AppError(400, "Invalid email address");
  }
  if (role !== undefined && !Object.values(USER_ROLE).includes(role)) {
    throw AppError(400, "role must be attendee or organizer");
  }

  const existing = await pool.query(`SELECT id FROM users WHERE email=$1`, [email]);
  if (existing.rowCount) {
    throw AppError(409, "Email already registered");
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

  if (isEmpty(email)) {
    throw AppError(400, "email is required");
  }
  if (isEmpty(password)) {
    throw AppError(400, "password is required");
  }

  const user = await pool.query(`SELECT * FROM users WHERE email=$1`, [email]);
  const matchPassword =
    user.rowCount !== 0 && (await bcrypt.compare(String(password), user.rows[0].password));
  if (!matchPassword) {
    throw AppError(401, "Invalid email or password");
  }

  const jwtPayload = {
    id: user.rows[0].id,
    name: user.rows[0].name,
    email: user.rows[0].email,
    role: user.rows[0].role,
  };

  const token = jwt.sign(jwtPayload, config.jwt_secret, {
    expiresIn: config.jwt_expires_in,
  });

  return {
    token,
    user: jwtPayload,
  };
};

export const authService = {
  signupUserInDB,
  loginUserInDB,
};
