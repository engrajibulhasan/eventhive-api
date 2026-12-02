import type { NextFunction, Request, Response } from "express";
import jwt from "jsonwebtoken";
import config from "../config";
import type { Role } from "../types";

const auth = (...roles: Role[]) => {
  return (req: Request, res: Response, next: NextFunction) => {
    //checking if the token is present in the request header
    //checking if the token is valid and not expired
    // if all the above checks pass, then we will attach the user object to the request object and call the next middleware
    console.log("===========auth middleware", roles);
    console.log("auth middleware", req.headers.authorization);
    const token = req.headers.authorization?.replace("Bearer ", "");
    if (!token) {
      return res
        .status(401)
        .json({ success: false, message: "Unauthorized access" });
    }
    let decoded: jwt.JwtPayload;
    try {
      decoded = jwt.verify(token, config.jwt_secret) as jwt.JwtPayload;
    } catch (err: any) {
      // invalid, malformed or expired token
      return res.status(401).json({ success: false, message: err.message });
    }

    if (roles.length > 0 && !roles.includes(decoded.role)) {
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
