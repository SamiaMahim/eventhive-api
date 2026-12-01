import { Pool } from "pg";
import config from "../config";

export const pool = new Pool({
    connectionString: config.connection_string,
})
export const initDB = async() => {
    try {
        await pool.query(`
            CREATE TABLE IF NOT EXISTS users(
            id SERIAL PRIMARY KEY,
            name VARCHAR(255) NOT NULL,
            email VARCHAR(255) UNIQUE NOT NULL,
            password VARCHAR(255) NOT NULL,
            role VARCHAR(20) DEFAULT 'attendee' NOT NULL,
            
            created_at TIMESTAMP DEFAULT NOW(),
            updated_at TIMESTAMP DEFAULT NOW()  

            )`)

             await pool.query(`
            CREATE TABLE IF NOT EXISTS events(
            id SERIAL PRIMARY KEY,
            title VARCHAR(255) NOT NULL,
            description TEXT NOT NULL,
            category VARCHAR(100) NOT NULL,
            date TIMESTAMP NOT NULL,
            location VARCHAR(255) NOT NULL,
            total_seats INT NOT NULL CHECK (
            available_seats >=0
            AND available_seats <= total_seats),
            
            price NUMERIC(10,2) NOT NULL (price>=0),
            organizer_id INT NOT NULL  REFERENCES users(id)
            ON DELETE CASCADE ,
            
            created_at TIMESTAMP DEFAULT NOW(),
            updated_at TIMESTAMP DEFAULT NOW()  

            )`)

            await pool.query(`
            CREATE TABLE IF NOT EXISTS bookings(
            id SERIAL PRIMARY KEY,
            event_id INT UNIQUE REFERENCES events(id) NOT NULL,
            attendee_id INT UNIQUE REFERENCES users(id) NOT NULL,
           
            tickets_booked VARCHAR(255) NOT NULL,
            total_price VARCHAR(255) NOT NULL,
            status VARCHAR(255) NOT NULL,
            
           
            
            created_at TIMESTAMP DEFAULT NOW(),
            updated_at TIMESTAMP DEFAULT NOW()  

            )`)
        console.log("Database Connected")
    } catch (error) {
        console.log(error)
        
    }
}
