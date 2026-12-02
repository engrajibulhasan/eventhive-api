import type { Request, Response } from "express";
import sendResponse from "../../utils/sendResponse";
import { authService } from "./auth.service";

const signupUser = async (req: Request, res: Response) => {
  const result = await authService.signupUserInDB(req.body ?? {});
  sendResponse(res, {
    status: 201,
    success: true,
    message: "User registered successfully",
    data: result,
  });
};

const loginUser = async (req: Request, res: Response) => {
  const result = await authService.loginUserInDB(req.body ?? {});
  sendResponse(res, {
    status: 200,
    success: true,
    message: "Login successful",
    data: result,
  });
};

export const authController = {
  signupUser,
  loginUser,
};
