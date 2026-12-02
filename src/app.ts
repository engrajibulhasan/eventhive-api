import express, {
  type Application,
  type Request,
  type Response,
} from "express";
import globalErrorHandler from "./middleware/globalErrorHandler";

import { authRouter } from "./modules/auth/auth.route";
import { bookingRouter } from "./modules/booking/booking.route";
import { eventRouter } from "./modules/event/event.route";
const app: Application = express();

// Logger Middleware
app.use(express.json());
app.use(express.text());
app.use(express.urlencoded({ extended: true }));
app.use("/api/v1/auth", authRouter);
app.use("/api/v1/events", eventRouter);
app.use("/api/v1/bookings", bookingRouter);

// Check Server
app.get("/", (req: Request, res: Response) => {
  res.status(200).json({ success: true, message: "EventHive API is running" });
});

// Global Error Handler Middleware (must be registered after all routes)
app.use(globalErrorHandler);

export default app;
