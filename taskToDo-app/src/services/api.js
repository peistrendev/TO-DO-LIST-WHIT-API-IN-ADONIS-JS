import axios from 'axios';

// Configura la base URL de tu API (ajusta según tu servidor AdonisJS)
const api = axios.create({

  baseURL: 'http://localhost:3333', // Cambia por la URL de tu API
  headers: {
    'Content-Type': 'application/json',
  },
  
});



export default api;