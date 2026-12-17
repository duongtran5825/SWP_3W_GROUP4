import { http } from './http';
const profilePath = (personal) => (personal ? '/me/member-profile' : '/me/coach-profile');
export const readTraining = (personal) => http.get(profilePath(personal));
export const saveTraining = (personal, data) => http.put(profilePath(personal), data);
export const studentDetail = (id) => http.get('/coach/members/' + id);
export const coachDetail = (id) => http.get('/coaches/' + id);
export const coachSubjects = () => http.get('/coaches/subjects');
export const coachPhoto = (id, kind) =>
  http.get(
    id
      ? '/coaches/' + id + '/' + kind
      : kind === 'avatar'
        ? '/me/avatar'
        : '/me/coach-profile/cover',
    { responseType: 'blob' },
  );
export const uploadCoachPhoto = ({ kind, file }) =>
  http.put(kind === 'avatar' ? '/me/avatar' : '/me/coach-profile/' + kind, file, {
    headers: { 'Content-Type': file.type },
  });
export const results = (page) => http.get('/me/course-results', { params: { page } });
export const resultPdf = (id) =>
  http.get('/me/course-results/' + id + '/pdf', { responseType: 'blob' });
export const rating = (id) => http.get('/classes/' + id + '/ratings/me');
export const rate = (id, data, updating) =>
  http.request({ url: '/classes/' + id + '/ratings', method: updating ? 'put' : 'post', data });
