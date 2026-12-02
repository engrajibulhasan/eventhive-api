import { Router } from "express";
import auth from "../../middleware/auth";
import { USER_ROLE } from "../../types";
import { bookingController } from "./booking.controller";

const router = Router();

router.post(
  "/",
  auth(USER_ROLE.attendee, USER_ROLE.organizer),
  bookingController.createBooking,
);
router.get(
  "/",
  auth(USER_ROLE.attendee, USER_ROLE.organizer),
  bookingController.getMyBookings,
);
router.patch(
  "/:id/cancel",
  auth(USER_ROLE.attendee, USER_ROLE.organizer),
  bookingController.cancelBooking,
);

export const bookingRouter = router;
