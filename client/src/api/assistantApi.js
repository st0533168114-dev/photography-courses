import api from "./axiosConfig";

export const askAssistant = async (message) => {
  const response = await api.post(`/assistant`, { message });
  return response.data;
};
