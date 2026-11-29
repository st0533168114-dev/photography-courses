import jwt from "jsonwebtoken";

const secretKey = process.env.JWT_SECRET;

export const getTokenUser = (authHeader) => {
  if (!authHeader) {
    return null;
  }
  const token = authHeader.slice(7); // הסרת הקידומת "Bearer " שבתחילת הכותרת
  try {
    const decoded = jwt.verify(token, secretKey);
    return {
      userId: decoded.userId,
      role: decoded.role,
    };
  } catch {
    return null;
  }
};

const jwtMiddleware = (req, res, next) => {
  const user = getTokenUser(req.headers.authorization);
  if (!user) {
    return res.status(401).send({
      message: "Unauthorized",
    });
  }
  req.user = user;
  next();
};
export default jwtMiddleware;
