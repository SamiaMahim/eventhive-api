import type { Request, Response } from "express";
import getAuthUser from "../../utils/getAuthUser.js";
import sendResponse from "../../utils/sendResponse.js";
import { parseId } from "../../utils/validators.js";
import { eventService } from "./event.service.js";

const createEvent = async (req: Request, res: Response) => {
  const event = await eventService.createEvent(req.body, getAuthUser(req).id);
  sendResponse(res, {
    statusCode: 201,
    message: "Event created successfully",
    data: event,
  });
};

const getAllEvents = async (req: Request, res: Response) => {
  const search = typeof req.query.search === "string" ? req.query.search : undefined;
  const events = await eventService.getAllEvents(search);
  sendResponse(res, {
    statusCode: 200,
    message: "Events retrieved successfully",
    data: events,
  });
};

const getEventById = async (req: Request, res: Response) => {
  const event = await eventService.getEventById(parseId(req.params.id));
  sendResponse(res, {
    statusCode: 200,
    message: "Event retrieved successfully",
    data: event,
  });
};

const updateEvent = async (req: Request, res: Response) => {
  const event = await eventService.updateEvent(parseId(req.params.id), req.body, getAuthUser(req).id);
  sendResponse(res, {
    statusCode: 200,
    message: "Event updated successfully",
    data: event,
  });
};

const deleteEvent = async (req: Request, res: Response) => {
  await eventService.deleteEvent(parseId(req.params.id), getAuthUser(req).id);
  sendResponse(res, {
    statusCode: 200,
    message: "Event deleted successfully",
    data: null,
  });
};

export const eventController = {
  createEvent,
  getAllEvents,
  getEventById,
  updateEvent,
  deleteEvent,
};
