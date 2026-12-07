import { authenticate } from "./jwt.middleware.js";

const optionalJwtMiddleware = async (req, res, next) => {
  await authenticate(req, res);
  next();
};
export default optionalJwtMiddleware;
