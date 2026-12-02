import type { Request, Response } from "express";
import sendResponse from "../../utils/sendResponse";
import { bookingService } from "./booking.service";

const createBooking = async (req: Request, res: Response) => {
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
};

const getMyBookings = async (req: Request, res: Response) => {
  const result = await bookingService.getMyBookingsFromDB(req.user?.id);
  sendResponse(res, {
    status: 200,
    success: true,
    message: "Bookings retrieved successfully",
    data: result,
  });
};

const cancelBooking = async (req: Request, res: Response) => {
  const result = await bookingService.cancelBookingInDB(req.params.id as string, req.user?.id);
  sendResponse(res, {
    status: 200,
    success: true,
    message: "Booking cancelled successfully",
    data: result,
  });
};

export const bookingController = {
  createBooking,
  getMyBookings,
  cancelBooking,
};
