import axios from 'axios';

// axios 实例：统一配置 baseURL、超时时间等
const http = axios.create({
  baseURL: '/api',
  timeout: 10000
});

// 请求拦截器：自动在请求头添加 token
http.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      // eslint-disable-next-line no-param-reassign
      config.headers = {
        ...(config.headers || {}),
        Authorization: `Bearer ${token}`
      };
    }
    return config;
  },
  (error) => Promise.reject(error)
);

export default http;

