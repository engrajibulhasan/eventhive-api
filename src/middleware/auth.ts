import type { NextFunction, Request, Response } from "express";
import jwt from "jsonwebtoken";
import config from "../config";
import { pool } from "../db";
import type { Role } from "../types";

const auth = (...roles: Role[]) => {
  return async (req: Request, res: Response, next: NextFunction) => {
    //checking if the token is present in the request header
    //checking if the token is valid and not expired
    // checking if the user exists in the database
    // if all the above checks pass, then we will attach the user object to the request object and call the next middleware
    console.log("===========auth middleware", roles);
    console.log("auth middleware", req.headers.authorization);
    const token = req.headers.authorization;
    if (!token) {
      return res
        .status(401)
        .json({ success: false, message: "Unauthorized access" });
    }
    let decoded: jwt.JwtPayload;
    try {
      decoded = jwt.verify(token, config.jwt_access_token_secret) as jwt.JwtPayload;
    } catch (err: any) {
      // invalid, malformed or expired token
      return res.status(401).json({ success: false, message: err.message });
    }

    const user = await pool.query("SELECT * FROM users WHERE email=$1", [
      decoded.email,
    ]);
    if (user.rowCount === 0) {
      return res.status(404).json({ success: false, message: "Invalid User" });
    }

    if (roles.length > 0 && !roles.includes(user.rows[0].role)) {
      return res
        .status(403)
        .json({
          success: false,
          message: "Forbidden! User doesn't have access",
        });
    }
    req.user = decoded;

    next();
  };
};

export default auth;
