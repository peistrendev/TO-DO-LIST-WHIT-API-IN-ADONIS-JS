import { createRouter, createWebHistory } from 'vue-router'
import login from '../components/login.vue'
import dashboard from '../components/dashboard.vue'


const routes = [  
  {
    path: '/login',
    name: 'login',
    component: login
  },
  {
    path: '/dashboard/:id',
    name: 'dashboard',
    component: dashboard
  }
]

const router = createRouter({
  history: createWebHistory(), // Esto quita el '#' de la URL
  routes
})

export default router