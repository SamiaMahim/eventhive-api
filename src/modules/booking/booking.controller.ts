import type { Request, Response } from "express";
import getAuthUser from "../../utils/getAuthUser";
import sendResponse from "../../utils/sendResponse";
import { parseId } from "../../utils/validators";
import { bookingService } from "./booking.service";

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
