import { config } from "dotenv";
import { pool } from "../../db";
import bycrypt from 'bcrypt';
import jwt from "jsonwebtoken";


const loginUserIntoDB = async(payLoad: {
    email: string,
    password: string
}) =>{

    const {email, password} = payLoad;
   

    const user = await pool.query(
        `SELECT * FROM users WHERE email = $1`,
        [email]
    );
  
    console.log(user.rows[0]);

    if (user.rowCount == 0){
        throw new Error("Invalid Credentials!")
    }


    const matchPassword = await bycrypt.compare
    (password, user.rows[0].password);
   

    if(!matchPassword){
    throw new Error ("Invalid credentials!!")
  }


  const jwtPayLoad = {
    id: user.rows[0].id,
    role: user.rows[0].role

  }

  const accessToken = jwt.sign(jwtPayLoad,
   "dfkjdl80kdfjl", {
    expiresIn: "1d",
   }
  );
  delete user.rows[0].password;
  return {accessToken, user: user.rows[0]};



}

export const authService = {
    loginUserIntoDB
}