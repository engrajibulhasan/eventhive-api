import dotenv from "dotenv";
import type { SignOptions } from "jsonwebtoken";
import path from "path";
dotenv.config({
  path: path.join(process.cwd(), ".env"),
});

const config = {
  port: process.env.PORT || 3000,
  dbUrl: process.env.DATABASE_URL || "",
  jwt_secret: process.env.JWT_SECRET || "",
  jwt_expires_in: (process.env.JWT_EXPIRES_IN || "7d") as NonNullable<
    SignOptions["expiresIn"]
  >,
};

export default config;
