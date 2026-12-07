import jwt from "jsonwebtoken";

const secretKey = process.env.JWT_SECRET;

// loginAt נשמר בכל טוקן מחודש, כדי שהחידוש האוטומטי ייעצר 7 ימים אחרי ההתחברות המקורית
export const signToken = (user, loginAt = Math.floor(Date.now() / 1000)) =>
  jwt.sign({ userId: user._id, role: user.role, loginAt }, secretKey, { expiresIn: "1h" });
