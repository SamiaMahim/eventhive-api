import { pool } from "../../db";

const createEventIntoDB = async (payload: any) => {
    const {
   title,
    description,
    category,
    date,
    location,
    total_seats,
    available_seats,
    price,
    organizer_id
    } = payload;

    const result = await pool.query(`
       INSERT INTO events (
    title,
    description,
    category,
    date,
    location,
    total_seats,
    available_seats,
    price,
    organizer_id
)
VALUES (
    $1, $2, $3, $4, $5, $6, $6, $7, $8
)
RETURNING *;
    `, [
        title,
    description,
    category,
    date,
    location,
    total_seats,
    available_seats,
    price,
    organizer_id
    ]);

    return result;
};

const getAllEventsFromDB = async(payload: any) =>{

   
 const result = await pool.query(`
    SELECT * FROM events`)
    return result 

}

const getSingleEventFromDB = async(payLoad: any) =>{

    const result = await pool.query(`
        `)
}


const updateEventIntoDB = async(payLoad: any) =>{

    const result = await pool.query(`
        `)
}

const deleteEventFromDB = async(payLoad: any) =>{

    const result = await pool.query(`
        `)
}



export const eventService = {
    createEventIntoDB,
    getAllEventsFromDB,
    getSingleEventFromDB,
    updateEventIntoDB,
    deleteEventFromDB
};