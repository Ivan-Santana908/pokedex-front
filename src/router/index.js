import { createRouter, createWebHistory } from 'vue-router'
import { defineAsyncComponent } from 'vue'

// Componentes cargados normalmente
import HomeView from '@/views/HomeView.vue'

// Componentes cargados con lazy loading
const PokemonView = defineAsyncComponent(() => import('@/views/PokemonView.vue'))
const TeamsView = defineAsyncComponent(() => import('@/views/TeamsView.vue'))
const BattlesView = defineAsyncComponent(() => import('@/views/BattlesView.vue'))
const FriendsView = defineAsyncComponent(() => import('@/views/FriendsView.vue'))

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: '/',
      redirect: '/pokemon'
    },
    {
      path: '/pokemon',
      name: 'pokemon',
      component: PokemonView,
      meta: { preload: true } // Precargar esta vista
    },
    {
      path: '/teams',
      name: 'teams',
      component: TeamsView
    },
    {
      path: '/battles',
      name: 'battles',
      component: BattlesView
    },
    {
      path: '/friends',
      name: 'friends',
      component: FriendsView
    },
    {
      path: '/:pathMatch(.*)*',
      redirect: '/'
    }
  ],
  scrollBehavior() {
    return { top: 0 }
  }
})

// Precargar rutas importantes
router.beforeEach((to, from, next) => {
  if (to.meta.preload) {
    // Precargar datos si es necesario
  }
  next()
})

export default router


