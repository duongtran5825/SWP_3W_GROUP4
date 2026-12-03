import { http } from './http';

export const getTeachingSchedule = async () => (await http.get('/coach/schedule')).data;

export const getClassMembers = async (classId) =>
  (await http.get(`/coach/classes/${classId}/members`)).data;
