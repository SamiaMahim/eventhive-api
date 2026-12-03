import { Router } from "express";
import { eventController } from "./event.controller";
import auth from '../../middleware/auth.middleware';
import { USER_Role } from '../../types/index';


const router = Router();

router.post('/', auth(), eventController.createEvent )

export const eventRouter = router;