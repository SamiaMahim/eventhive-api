import type { Request, Response } from "express";
import { eventService } from "./event.service";
import { userInfo } from "node:os";
import sendResponse from "../../utils/sendResponse";






const createEvent = async(req: Request, res: Response) =>{
    try {
     
        const result = await eventService.createEventIntoDB(req.body, req.user?.id)
         sendResponse(res,{
      statusCode: 200,
      success: true,
      message: "Event created successfully",
      data: result
    });
        
        
    } catch (error: any) {
        sendResponse(res,{
      statusCode: 401,
      success: false,
      message: error.message,
      error: error,
    });
        
    }
}

export const eventController = {
    createEvent
}