import axios from 'axios';

// Do not import or use `dotenv` in frontend code — Create React App
// automatically loads `.env` variables that are prefixed with
// `REACT_APP_` into `process.env` at build time. Prefer `REACT_APP_API_URL`
// (this repo's .env uses that) and fall back to other names for
// backward-compatibility.
const API_BASE =   process.env.REACT_APP_BACKEND_URL || 'http://localhost:4000/api';

const instance = axios.create({ baseURL: API_BASE });

export const setToken = (token) => {
  if (token) instance.defaults.headers.common['Authorization'] = `Bearer ${token}`;
  else delete instance.defaults.headers.common['Authorization'];
};

export default instance;
