
import { get } from "http";
import { pool } from "../../db";
import type { IUser } from "./user.interface";

import bycrypt from "bcrypt"




const createUserIntoDB = async(payLoad: IUser) =>{
const {name, email, password, role} = payLoad;
    

const hashPassword = await bycrypt.hash(password, 8);
// console.log(hash)
const result = await pool.query(
   ` INSERT INTO users(name, email, password, role) VALUES 
($1, $2, $3, $4) RETURNING *
`, [name, email, hashPassword, role]
)

delete result.rows[0].password;
return result;
}

const getAllUserFromDB = async() =>{
    const result = await pool.query(`
      SELECT * FROM users
      `)
    //   console.log(result);
    return result
}






export const userService = {
    createUserIntoDB,
    getAllUserFromDB,
   
}