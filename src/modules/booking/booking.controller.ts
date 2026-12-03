import type { Request, Response } from "express";
import getAuthUser from "../../utils/getAuthUser.js";
import sendResponse from "../../utils/sendResponse.js";
import { parseId } from "../../utils/validators.js";
import { bookingService } from "./booking.service.js";

const createBooking = async (req: Request, res: Response) => {
  const booking = await bookingService.createBooking(req.body, getAuthUser(req).id);
  sendResponse(res, {
    statusCode: 201,
    message: "Tickets booked successfully",
    data: booking,
  });
};

const getMyBookings = async (req: Request, res: Response) => {
  const bookings = await bookingService.getMyBookings(getAuthUser(req).id);
  sendResponse(res, {
    statusCode: 200,
    message: "Bookings retrieved successfully",
    data: bookings,
  });
};

const cancelBooking = async (req: Request, res: Response) => {
  const booking = await bookingService.cancelBooking(parseId(req.params.id), getAuthUser(req).id);
  sendResponse(res, {
    statusCode: 200,
    message: "Booking cancelled successfully",
    data: booking,
  });
};

export const bookingController = {
  createBooking,
  getMyBookings,
  cancelBooking,
};
