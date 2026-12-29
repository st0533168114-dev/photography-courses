import { rateLimit } from "express-rate-limit";

const assistantRateLimit = rateLimit({
  windowMs: 60 * 60 * 1000,
  limit: 20,
  keyGenerator: (req) => req.user.userId,
  standardHeaders: true,
  legacyHeaders: false,
  message: { message: "שאלתם הרבה שאלות, נסו שוב בעוד זמן מה" },
});

export default assistantRateLimit;
