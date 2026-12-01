import type { Response } from "express";
type TResponse <T>={
    status: number;
    success: boolean;
    message: string;
    data?: T;
    error?: any;
}
const sendResponse=<T>(res:Response,data:TResponse<any>)=>{
    console.log("sendResponse called");
    res.status(data.status).json({
      success: data.success,
      message: data.message,
      data: data.data,
      error: data.error,
    });
}
export default sendResponse;