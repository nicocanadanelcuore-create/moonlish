import { createRouter, createWebHistory } from 'vue-router'
import HomeView from '../views/HomeView.vue'
import GiocoView from '../views/GiocoView.vue'
import DiarioView from '../views/DiarioView.vue'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    { path: '/', name: 'home', component: HomeView },
    { path: '/gioco', name: 'gioco', component: GiocoView },
    { path: '/diario', name: 'diario', component: DiarioView },
  ],
})

export default router