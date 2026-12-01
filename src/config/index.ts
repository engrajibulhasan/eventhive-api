import dotenv from "dotenv";
import type { SignOptions } from "jsonwebtoken";
import path from "path";
dotenv.config({
  path: path.join(process.cwd(), ".env"),
});

const config = {
  port: process.env.PORT || 3000,
  dbUrl: process.env.DB_URL || "",
  jwt_access_token_secret: (process.env.JWT_ACCESS_TOKEN_SECRET as string) || "",
  jwt_refresh_token_secret: (process.env.JWT_REFRESH_TOKEN_SECRET as string) || "",
  access_token_expires_in: (process.env.ACCESS_TOKEN_EXPIRES_IN ||
    "1d") as NonNullable<SignOptions["expiresIn"]>,
  refresh_token_expires_in: (process.env.REFRESH_TOKEN_EXPIRES_IN ||
    "30d") as NonNullable<SignOptions["expiresIn"]>,
};

export default config;
