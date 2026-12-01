import express, { type Application, type Request, type Response } from "express" ;

import config from "./config";
import { userRouter } from "./modules/users/user.route";
import { authRoute } from "./modules/auth/auth.route";
import logger from "./middleware/logger";
import { eventRouter } from "./modules/events/event.route";
import { bookingRouter } from "./modules/bookings/bookings.route";

const app: Application = express() // declared app with expres 
const port = 5000


app.use(express.json());
app.use(express.text());
app.use(express.urlencoded({extended: true})); //how many data we send it can receive a nested data for this
app.use(logger);

// console.log(pool);

app.use('/api/v1/signup', userRouter)
app.use('/api/v1/events', eventRouter)
app.use('/api/v1/auth', authRoute)
app.use('/api/v1/bookings', bookingRouter)


app.get('/', (req: Request, res:Response) => { 
    // console.log(req) //and with that app we created api end point with app.get
//   res.send('This is root route!')
 

res.status(200).json({
 success: true,
 message: "This is root route",
 author: "PH",
})
})


export default app