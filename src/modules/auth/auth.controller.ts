import type { Request, Response } from "express";
import sendResponse from "../../utils/sendResponse";
import { authService } from "./auth.service";

const signupUser = async (req: Request, res: Response) => {
  try {
    const result = await authService.signupUserInDB(req.body ?? {});
    sendResponse(res, {
      status: 201,
      success: true,
      message: "User registered successfully",
      data: result,
    });
  } catch (err: any) {
    sendResponse(res, {
      status: err.statusCode || 500,
      success: false,
      message: err.message,
    });
  }
};

const loginUser = async (req: Request, res: Response) => {
  try {
    const result = await authService.loginUserInDB(req.body ?? {});
    sendResponse(res, {
      status: 200,
      success: true,
      message: "Login successful",
      data: result,
    });
  } catch (err: any) {
    sendResponse(res, {
      status: err.statusCode || 500,
      success: false,
      message: err.message,
    });
  }
};

export const authController = {
  signupUser,
  loginUser,
};
