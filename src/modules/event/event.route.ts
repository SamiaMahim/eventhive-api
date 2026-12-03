import { Router } from "express";
import auth from "../../middleware/auth.middleware";
import validate from "../../middleware/validate.middleware";
import { USER_ROLE } from "../../types";
import { idParamSchema } from "../../utils/validators";
import { eventController } from "./event.controller";
import { createEventSchema, eventQuerySchema, updateEventSchema } from "./event.validation";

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
