<template>
  <nav class="bg-gradient-to-r from-red-600 to-red-700 shadow-lg sticky top-0 z-50">
    <div class="max-w-7xl mx-auto px-4">
      <div class="flex justify-between items-center h-16">
        <!-- Logo -->
        <router-link to="/" class="flex items-center gap-2">
          <span class="text-2xl font-bold text-white">PokéDex</span>
        </router-link>

        <!-- Desktop Menu -->
        <div class="hidden md:flex items-center gap-8">
          <router-link
            to="/pokemon"
            class="text-white hover:text-yellow-300 font-semibold transition"
            :class="{ 'text-yellow-300 border-b-2 border-yellow-300': route.path === '/pokemon' }"
          >
            Pokémon
          </router-link>
          <router-link
            to="/teams"
            class="text-white hover:text-yellow-300 font-semibold transition"
            :class="{ 'text-yellow-300 border-b-2 border-yellow-300': route.path === '/teams' }"
          >
            Equipos
          </router-link>
          <router-link
            to="/battles"
            class="text-white hover:text-yellow-300 font-semibold transition"
            :class="{ 'text-yellow-300 border-b-2 border-yellow-300': route.path === '/battles' }"
          >
            Batallas
          </router-link>
          <router-link
            to="/friends"
            class="text-white hover:text-yellow-300 font-semibold transition relative"
            :class="{ 'text-yellow-300 border-b-2 border-yellow-300': route.path === '/friends' }"
          >
            Amigos
            <span v-if="pendingRequests > 0" class="absolute -top-2 -right-3 bg-yellow-400 text-red-600 rounded-full w-5 h-5 flex items-center justify-center text-xs font-bold">
              {{ pendingRequests }}
            </span>
          </router-link>
        </div>

        <!-- Mobile Menu Button -->
        <button
          @click="mobileMenuOpen = !mobileMenuOpen"
          class="md:hidden text-white text-2xl"
        >
          ☰
        </button>
      </div>

      <!-- Mobile Menu -->
      <div v-if="mobileMenuOpen" class="md:hidden pb-4 space-y-2">
        <router-link
          to="/pokemon"
          class="block text-white hover:bg-red-500 px-4 py-2 rounded transition"
          @click="mobileMenuOpen = false"
        >
          Pokémon
        </router-link>
        <router-link
          to="/teams"
          class="block text-white hover:bg-red-500 px-4 py-2 rounded transition"
          @click="mobileMenuOpen = false"
        >
          Equipos
        </router-link>
        <router-link
          to="/battles"
          class="block text-white hover:bg-red-500 px-4 py-2 rounded transition"
          @click="mobileMenuOpen = false"
        >
          Batallas
        </router-link>
        <router-link
          to="/friends"
          class="block text-white hover:bg-red-500 px-4 py-2 rounded transition"
          @click="mobileMenuOpen = false"
        >
          Amigos
          <span v-if="pendingRequests > 0" class="ml-2 bg-yellow-400 text-red-600 rounded-full px-2 py-0.5 text-xs font-bold">
            {{ pendingRequests }}
          </span>
        </router-link>
      </div>
    </div>
  </nav>
</template>

<script setup>
import { ref, computed } from 'vue'
import { useRoute } from 'vue-router'
import { useFriendStore } from '@/stores/friendStore'

const route = useRoute()
const mobileMenuOpen = ref(false)
const friendStore = useFriendStore()

const pendingRequests = computed(() => {
  return friendStore.getPendingRequests().length
})
</script>

<style scoped>
</style>
