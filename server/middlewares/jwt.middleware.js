import jwt from "jsonwebtoken";
import users from "../models/user.js";
import { signToken } from "../services/token.service.js";

const secretKey = process.env.JWT_SECRET;
const RENEW_WINDOW_SECONDS = 30 * 60;
const MAX_SESSION_SECONDS = 7 * 24 * 60 * 60;

const decodeToken = (authHeader) => {
  if (!authHeader) {
    return null;
  }
  const token = authHeader.slice(7); // הסרת הקידומת "Bearer " שבתחילת הכותרת
  try {
    return jwt.verify(token, secretKey);
  } catch {
    return null;
  }
};

const renewTokenIfNeeded = async (decoded, res) => {
  const now = Math.floor(Date.now() / 1000);
  if (decoded.exp - now > RENEW_WINDOW_SECONDS || now - decoded.loginAt > MAX_SESSION_SECONDS) {
    return;
  }
  // בדיקה במסד, כדי שמשתמש שהושבת או נמחק לא יקבל טוקן חדש
  const user = await users.findById(decoded.userId).select("role status");
  if (user?.status !== "active") {
    return;
  }
  res.set("X-Token", signToken(user, decoded.loginAt));
};

export const checkAndRenewToken = async (req, res) => {
  const decoded = decodeToken(req.headers.authorization);
  if (!decoded) {
    return false;
  }
  req.user = { userId: decoded.userId, role: decoded.role };
  await renewTokenIfNeeded(decoded, res);
  return true;
};

const jwtMiddleware = async (req, res, next) => {
  if (!(await checkAndRenewToken(req, res))) {
    return res.status(401).send({
      message: "Unauthorized",
    });
  }
  next();
};
export default jwtMiddleware;
