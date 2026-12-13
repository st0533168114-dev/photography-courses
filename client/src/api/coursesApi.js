import api from "./axiosConfig";

export const getCourses = async () => {
  const response = await api.get(`/courses`);
  return response.data;
};
export const getCoursesCount = async () => {
  const response = await api.get(`/courses/count`);
  return response.data.count;
};
export const getCourseById = async (courseId) => {
  const response = await api.get(`/courses/${courseId}`);
  return response.data;
};
export const getCourseLessons = async (courseId) => {
  const response = await api.get(`/courses/${courseId}/lessons`);
  return response.data;
};
export const addCourse = async (course) => {
  const response = await api.post(`/courses`, course);
  return response.data;
};
export const updateCourse = async (courseId, courseToUpdate) => {
  const response = await api.put(`/courses/${courseId}`, courseToUpdate);
  return response.data;
};
export const changeCourseStatus = async (courseId, action) => {
  const response = await api.put(`/courses/${courseId}/status`, { action });
  return response.data;
};
export const setCoursesSale = async (sale) => {
  const response = await api.put(`/courses/sale`, sale);
  return response.data;
};
export const removeCoursesSale = async (courseIds) => {
  const response = await api.put(`/courses/sale/cancel`, { courseIds });
  return response.data;
};
export const deleteCourse =async (courseId) => {
  const response = await api.delete(`/courses/${courseId}`);
  return response.data;
};
