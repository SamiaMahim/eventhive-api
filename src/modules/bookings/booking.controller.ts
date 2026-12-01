import type { Request, Response } from "express";
import { bookingService } from "./booking.service";

const createBookings = async(req: Request, res: Response) =>{
    try {
            const result = await bookingService.createBookingIntoDB(req.body);

    } catch (error: any) {
         res.status(500).json({
      success: false,
      message: error?.message,
      error: error,
    });
        
    }
}


export const bookingController = {
    createBookings
}