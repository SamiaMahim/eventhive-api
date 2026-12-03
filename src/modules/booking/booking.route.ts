import { Router } from "express";
import auth from "../../middleware/auth.middleware.js";
import validate from "../../middleware/validate.middleware.js";
import { USER_ROLE } from "../../types/index.js";
import { idParamSchema } from "../../utils/validators.js";
import { bookingController } from "./booking.controller.js";
import { createBookingSchema } from "./booking.validation.js";

const router = Router();

router.post(
  "/",
  auth(USER_ROLE.attendee, USER_ROLE.organizer),
  validate({ body: createBookingSchema }),
  bookingController.createBooking,
);
router.get("/", auth(), bookingController.getMyBookings);
router.patch("/:id/cancel", auth(), validate({ params: idParamSchema }), bookingController.cancelBooking);

export const bookingRouter = router;
