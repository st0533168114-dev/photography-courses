import { getTokenUser } from "./jwt.middleware.js";

const optionalJwtMiddleware = (req, res, next) => {
  const user = getTokenUser(req.headers.authorization);
  if (user) {
    req.user = user;
  }
  next();
};
export default optionalJwtMiddleware;
