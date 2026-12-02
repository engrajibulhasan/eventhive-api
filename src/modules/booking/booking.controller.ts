import type { Request, Response } from "express";
import sendResponse from "../../utils/sendResponse";
import { bookingService } from "./booking.service";

const createBooking = async (req: Request, res: Response) => {
  try {
    const result = await bookingService.createBookingInDB(
      req.body ?? {},
      req.user?.id,
    );
    sendResponse(res, {
      status: 201,
      success: true,
      message: "Tickets booked successfully",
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

const getMyBookings = async (req: Request, res: Response) => {
  try {
    const result = await bookingService.getMyBookingsFromDB(req.user?.id);
    sendResponse(res, {
      status: 200,
      success: true,
      message: "Bookings retrieved successfully",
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

const cancelBooking = async (req: Request, res: Response) => {
  try {
    const result = await bookingService.cancelBookingInDB(req.params.id as string, req.user?.id);
    sendResponse(res, {
      status: 200,
      success: true,
      message: "Booking cancelled successfully",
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

export const bookingController = {
  createBooking,
  getMyBookings,
  cancelBooking,
};
