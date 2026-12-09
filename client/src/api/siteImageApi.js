import api from "./axiosConfig";

export const getSiteImages = async () => {
  const response = await api.get(`/siteImages`);
  return response.data;
};

export const addSiteImage = async (siteImage) => {
  const response = await api.post(`/siteImages`, siteImage);
  return response.data;
};

export const updateSiteImage = async (siteImageId, siteImageToUpdate) => {
  const response = await api.put(`/siteImages/${siteImageId}`, siteImageToUpdate);
  return response.data;
};

export const deleteSiteImage = async (siteImageId) => {
  const response = await api.delete(`/siteImages/${siteImageId}`);
  return response.data;
};
