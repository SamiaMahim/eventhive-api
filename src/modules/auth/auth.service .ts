
import config from "../../config";
import { pool } from "../../db";
import type { IUser } from "./auth.interface";
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';

const signupUserIntoDB = async(payload:IUser) =>{
  const {name, email, password, role} = payload;
  const hashPassword = await bcrypt.hash(password, 8);

  const result = await pool.query(`
    INSERT INTO users (name, email, password, role)VALUES
   ($1, $2, $3, $4) RETURNING *
    `, [name, email, hashPassword, role])

    delete result.rows[0].password;
    return result
}


const loginUserIntoDB = async(payload:IUser) =>{
     const {email, password} = payload;

     const user = await pool.query(
    `SELECT * FROM users WHERE email = $1`,
    [email]
  );
   if (user.rowCount == 0){
    throw new Error("Invalid credentials!!")
  }

  const matchPassword = await bcrypt.compare
  (password, user.rows[0].password);
  
   if(!matchPassword){
    throw new Error ("Invalid credentials!!")
  }
  
   const jwtPayLoad = {
    id: user.rows[0].id,
    role: user.rows[0].role

  }

  const accessToken = jwt.sign(jwtPayLoad, config.jwt_secret,
    {
        expiresIn: "1d"
    }
  )
  
    delete user.rows[0].password;
  return {accessToken, user: user.rows[0]};
}



export const authService = {
    signupUserIntoDB,
    loginUserIntoDB
}