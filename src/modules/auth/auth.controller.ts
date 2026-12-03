import type { Request, Response } from "express";
import { pool } from "../../db";
import {  authService } from "./auth.service ";
import sendResponse from "../../utils/sendResponse";


const SignUpUser = async(req: Request, res: Response) => {
    try {
    const result = await authService.signupUserIntoDB(req.body);
     res.status(201).json({
      success: true,
      message: "User registered successfully",
      data: result.rows[0],
    });
        
    } catch (error: any) {
      res.status(409).json({
      success: false,
      message: "Email already registered",
      error: error,
    });
}

}

const logInUser = async(req: Request, res: Response) =>{
    try {
          const result = await authService.loginUserIntoDB(req.body);

    sendResponse(res,{
      statusCode: 200,
      success: true,
      message: "User Login successfully",
      data: result
    });
        
    } catch (error:any) {
    sendResponse(res,{
      statusCode: 401,
      success: false,
      message: error.message,
      error: error,
    });
        
    }

}

export const authController = {
    SignUpUser,
    logInUser

}