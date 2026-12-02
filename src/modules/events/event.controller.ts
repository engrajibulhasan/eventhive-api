import type { Request, Response } from "express";
import sendResponse from "../../utils/sendResponse";
import { eventService } from "./event.service";

const createEvent = async (req: Request, res: Response) => {
  try {
    const result = await eventService.createEventInDB(req.body ?? {}, req.user?.id);
    sendResponse(res, {
      status: 201,
      success: true,
      message: "Event created successfully",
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

const getAllEvents = async (req: Request, res: Response) => {
  try {
    const result = await eventService.getAllEventsFromDB(req.query.search as string);
    sendResponse(res, {
      status: 200,
      success: true,
      message: "Events retrieved successfully",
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

export const eventController = {
  createEvent,
  getAllEvents,
};
