import type { Request, Response } from "express";
import { eventService } from "./event.service";

const createEvent = async(req: Request, res: Response) =>{
  try {
    const result = await eventService.createEventIntoDB(req.body);
     res.status(201).json({
      success: true,
      message: "Event created successfully",
      data: result.rows[0],
    
  } )
} catch (error: any) {
     res.status(500).json({
      success: false,
      message: error?.message,
      error: error,
    });
  }
}

const getAllEvents = async(req: Request, res: Response) =>{
    try {
        const result = await eventService.getAllEventsFromDB(req.body);
    } catch (error: any) {
         res.status(500).json({
      success: false,
      message: error?.message,
      error: error,
    });
    }
}

const getSingleEvent = async(req: Request, res: Response)=>{
 try {
    const result = await eventService.getSingleEventFromDB(req.body);
 } catch (error: any) {
     res.status(500).json({
      success: false,
      message: error?.message,
      error: error,
    });
 }
}

const updateEvent =async(req: Request, res: Response)=>{
 try {
    const result = await eventService.updateEventIntoDB(req.body)
 } catch (error: any) {
     res.status(500).json({
      success: false,
      message: error?.message,
      error: error,
    });
 }
}


const deleteEvent = async(req:Request, res: Response ) =>{
 try {
    const result = await eventService.updateEventIntoDB(req.body)
 } catch (error: any) {
     res.status(500).json({
      success: false,
      message: error?.message,
      error: error,
    });
 }
}



export const eventController = {
    createEvent,
    getAllEvents,
    getSingleEvent,
    updateEvent,
    deleteEvent
}