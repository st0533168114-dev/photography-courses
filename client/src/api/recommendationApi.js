import api from "./axiosConfig";

export const getRecommendations = async () => {
  const response = await api.get(`/recommendations`);
  return response.data;
};

export const getRecommendationById = async (recommendationId) => {
  const response = await api.get(`/recommendations/${recommendationId}`);
  return response.data;
};

export const addRecommendation = async (recommendation) => {
  const response = await api.post(`/recommendations`, recommendation);
  return response.data;
};

export const updateRecommendation = async (recommendationId, recommendationToUpdate) => {
  const response = await api.put(`/recommendations/${recommendationId}`, recommendationToUpdate);
  return response.data;
};

export const deleteRecommendation = async (recommendationId) => {
  const response = await api.delete(`/recommendations/${recommendationId}`);
  return response.data;
};
