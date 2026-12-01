import type { Request, Response } from "express";
import { userService } from "./user.service";

const createUser = async(req: Request, res:Response)=>{
    
try {
   

const result = await userService.createUserIntoDB(req.body)

res.status(201).json({
 success: true,
 message: "User registered successfully",
 data: result.rows[0]
})
    
} catch (error: any) {
    res.status(500).json({
 success: false,
 message: error?.message,
 error: error,
})
    
}

}

const getAllUser = async (req: Request, res: Response) => {
//   console.log("From controller:", req.user)
  try {
    const result = await userService.getAllUserFromDB();
    res.status(200).json({
      success: true,
      message: "User retrieved successfully",
      data: result.rows,
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      message: error?.message,
      data: error,
    });
  }
};



export const userController = {
    createUser,
    getAllUser,
   
}