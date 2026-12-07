import { checkAndRenewToken } from "./jwt.middleware.js";

const optionalJwtMiddleware = async (req, res, next) => {
  await checkAndRenewToken(req, res);
  next();
};
export default optionalJwtMiddleware;
