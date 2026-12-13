import api from "./axiosConfig";

export const getOrders = async (userId, limit) => {
  const response = await api.get(`/orders`, { params: { userId, limit } });
  return response.data;
};
export const getMonthlyRevenue = async () => {
  const response = await api.get(`/orders/revenue/monthly`);
  return response.data;
};
export const getOrdersCount = async () => {
  const response = await api.get(`/orders/count`);
  return response.data.count;
};
export const getUserOrders = async () => {
  const response = await api.get(`/orders/user-orders`);
  return response.data;
};
export const getOrderById = async (orderId) => {
  const response = await api.get(`/orders/${orderId}`);
  return response.data;
};
export const addOrder = async (order) => {
  const response = await api.post(`/orders`, order);
  return response.data;
};
export const captureOrder = async (orderId) => {
  const response = await api.post(`/orders/${orderId}/capture`);
  return response.data;
};
