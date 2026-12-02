import type { Request, Response } from "express";
import sendResponse from "../../utils/sendResponse";
import { eventService } from "./event.service";

const createEvent = async (req: Request, res: Response) => {
  const result = await eventService.createEventInDB(
    req.body ?? {},
    req.user?.id,
  );
  sendResponse(res, {
    status: 201,
    success: true,
    message: "Event created successfully",
    data: result,
  });
};

const getAllEvents = async (req: Request, res: Response) => {
  const result = await eventService.getAllEventsFromDB(
    req.query.search as string,
  );
  sendResponse(res, {
    status: 200,
    success: true,
    message: "Events retrieved successfully",
    data: result,
  });
};

const getEventById = async (req: Request, res: Response) => {
  const result = await eventService.getEventByIdFromDB(
    req.params.id as string,
  );
  sendResponse(res, {
    status: 200,
    success: true,
    message: "Event retrieved successfully",
    data: result,
  });
};

const updateEvent = async (req: Request, res: Response) => {
  const result = await eventService.updateEventInDB(
    req.params.id as string,
    req.body ?? {},
    req.user?.id,
  );
  sendResponse(res, {
    status: 200,
    success: true,
    message: "Event updated successfully",
    data: result,
  });
};

const deleteEvent = async (req: Request, res: Response) => {
  const result = await eventService.deleteEventFromDB(
    req.params.id as string,
    req.user?.id,
  );
  sendResponse(res, {
    status: 200,
    success: true,
    message: "Event deleted successfully",
    data: result,
  });
};

export const eventController = {
  createEvent,
  getAllEvents,
  getEventById,
  updateEvent,
  deleteEvent,
};
