import axios from 'axios';

const api = axios.create({
  baseURL: 'http://users-service:3000/api', // << Όνομα του backend service
  withCredentials: true,                // Για cookies/sessions
});

export default api;
