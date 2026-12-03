import { Router } from "express";
import auth from "../../middleware/auth.middleware";
import validate from "../../middleware/validate.middleware";
import { USER_ROLE } from "../../types";
import { idParamSchema } from "../../utils/validators";
import { bookingController } from "./booking.controller";
import { createBookingSchema } from "./booking.validation";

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
