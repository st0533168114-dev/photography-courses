import api from "./axiosConfig";

export const getHomeImages = async () => {
  const response = await api.get(`/homeImages`);
  return response.data;
};

export const addHomeImage = async (homeImage) => {
  const response = await api.post(`/homeImages`, homeImage);
  return response.data;
};

export const updateHomeImage = async (homeImageId, homeImageToUpdate) => {
  const response = await api.put(`/homeImages/${homeImageId}`, homeImageToUpdate);
  return response.data;
};

export const deleteHomeImage = async (homeImageId) => {
  const response = await api.delete(`/homeImages/${homeImageId}`);
  return response.data;
};
