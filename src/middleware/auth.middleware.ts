import type { NextFunction, Request, Response } from "express";
import type { Role } from "../types";
import config from "../config";
import jwt, { type JwtPayload } from 'jsonwebtoken';
import { pool } from "../db";


const auth= (...roles:Role[])=>{
    return async(req:Request, res: Response, next: NextFunction) =>{
     
        try {
             const token = req.headers.authorization?.split(" ")[1];
            if (!token) {
        return res.status(401).json({
          success: false,
          message: "Unauthorized access",
        });
      }
      const decode = jwt.verify(token as string, config.jwt_secret) as JwtPayload
         
      const user = await pool.query(`SELECT * FROM users WHERE email = $1`, [
        decode.email
      ]);
      console.log(user.rows[0])

        next();
        } catch (error:any) {
            
        }

  
}

}

export default auth