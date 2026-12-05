import axios from 'axios'

const api = axios.create({
  baseURL: import.meta.env.PROD
    ? 'https://habitflow-mkcc.onrender.com/api/v1'
    : 'http://localhost:5000/api/v1'
})

api.interceptors.request.use(config => {
  const token = localStorage.getItem('hf_token')

  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }

  return config
})

api.interceptors.response.use(
  response => response.data,
  error => {
    if (error.response?.status === 401) {
      localStorage.removeItem('hf_token')
      localStorage.removeItem('hf_user')
    }

    return Promise.reject(
      error.response?.data || { message: 'Network error' }
    )
  }
)

export default api