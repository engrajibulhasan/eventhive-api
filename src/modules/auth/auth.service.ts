import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import config from "../../config";
import { pool } from "../../db";
import { USER_ROLE } from "../../types";
import AppError from "../../utils/AppError";
import type { loginPayload, signupPayload } from "./auth.interface";

const isNonEmptyString = (value: unknown) =>
  typeof value === "string" && value.trim().length > 0;

const signupUserInDB = async (payload: signupPayload) => {
  const { name, email, password, role } = payload;

  if (!isNonEmptyString(name) || !isNonEmptyString(email) || !isNonEmptyString(password)) {
    throw new AppError(400, "name, email and password are required");
  }
  if (!/^\S+@\S+\.\S+$/.test(email)) {
    throw new AppError(400, "Invalid email address");
  }
  if (role !== undefined && !Object.values(USER_ROLE).includes(role)) {
    throw new AppError(400, "role must be attendee or organizer");
  }

  const existing = await pool.query(`SELECT id FROM users WHERE email=$1`, [email]);
  if (existing.rowCount) {
    throw new AppError(409, "Email already registered");
  }

  const hashPassword = await bcrypt.hash(password, 10);
  const result = await pool.query(
    `INSERT INTO users (name, email, password, role)
     VALUES ($1, $2, $3, COALESCE($4, 'attendee'))
     RETURNING id, name, email, role, created_at, updated_at`,
    [name.trim(), email, hashPassword, role ?? null],
  );
  return result.rows[0];
};

const loginUserInDB = async (payload: loginPayload) => {
  const { email, password } = payload;

  if (!isNonEmptyString(email) || !isNonEmptyString(password)) {
    throw new AppError(400, "email and password are required");
  }

  const user = await pool.query(`SELECT * FROM users WHERE email=$1`, [email]);
  const matchPassword =
    user.rowCount !== 0 && (await bcrypt.compare(password, user.rows[0].password));
  if (!matchPassword) {
    throw new AppError(401, "Invalid email or password");
  }

  const jwtPayload = {
    id: user.rows[0].id,
    email: user.rows[0].email,
    name: user.rows[0].name,
    role: user.rows[0].role,
  };

  const token = jwt.sign(jwtPayload, config.jwt_access_token_secret, {
    expiresIn: config.access_token_expires_in,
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
