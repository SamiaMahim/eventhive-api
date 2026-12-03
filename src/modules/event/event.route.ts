import { Router } from "express";
import auth from "../../middleware/auth.middleware.js";
import validate from "../../middleware/validate.middleware.js";
import { USER_ROLE } from "../../types/index.js";
import { idParamSchema } from "../../utils/validators.js";
import { eventController } from "./event.controller.js";
import { createEventSchema, eventQuerySchema, updateEventSchema } from "./event.validation.js";

const router = Router();

router.post("/", auth(USER_ROLE.organizer), validate({ body: createEventSchema }), eventController.createEvent);
router.get("/", validate({ query: eventQuerySchema }), eventController.getAllEvents);
router.get("/:id", validate({ params: idParamSchema }), eventController.getEventById);
router.patch(
  "/:id",
  auth(),
  validate({ params: idParamSchema, body: updateEventSchema }),
  eventController.updateEvent,
);
router.delete("/:id", auth(), validate({ params: idParamSchema }), eventController.deleteEvent);

export const eventRouter = router;
