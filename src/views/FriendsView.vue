<template>
  <div class="min-h-screen bg-gray-50">
    <div class="max-w-4xl mx-auto px-4 py-8">
      <h1 class="text-4xl font-bold text-gray-800 mb-8">Mis Amigos</h1>

      <!-- Add Friend Section -->
      <div class="bg-white rounded-lg shadow-lg p-6 mb-8">
        <h2 class="text-2xl font-bold text-gray-800 mb-4">Agregar Amigo</h2>
        <div class="flex gap-2 flex-col sm:flex-row">
          <input
            v-model="newFriendUsername"
            type="text"
            placeholder="Nombre de usuario"
            class="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:border-blue-600"
          />
          <input
            v-model="newFriendEmail"
            type="email"
            placeholder="Email (opcional)"
            class="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:border-blue-600"
          />
          <button
            @click="addFriend"
            :disabled="!newFriendUsername.trim()"
            :class="newFriendUsername.trim() ? 'bg-blue-600 hover:bg-blue-700' : 'bg-gray-400 cursor-not-allowed'"
            class="text-white font-bold py-2 px-6 rounded-lg transition"
          >
            Agregar
          </button>
        </div>
      </div>

      <!-- Tabs -->
      <div class="flex gap-4 mb-8 border-b-2">
        <button
          @click="activeTab = 'friends'"
          :class="activeTab === 'friends' ? 'border-b-4 border-blue-600 text-blue-600' : 'text-gray-600 hover:text-gray-800'"
          class="font-bold py-2 px-4 transition"
        >
          Mis Amigos ({{ friendStore.friends.length }})
        </button>
        <button
          @click="activeTab = 'requests'"
          :class="activeTab === 'requests' ? 'border-b-4 border-blue-600 text-blue-600' : 'text-gray-600 hover:text-gray-800'"
          class="font-bold py-2 px-4 transition relative"
        >
          Solicitudes
          <span v-if="friendStore.getPendingRequests().length > 0" class="absolute -top-3 -right-3 bg-red-500 text-white rounded-full w-6 h-6 flex items-center justify-center text-xs font-bold">
            {{ friendStore.getPendingRequests().length }}
          </span>
        </button>
      </div>

      <!-- Friends List -->
      <div v-if="activeTab === 'friends'">
        <div v-if="friendStore.friends.length === 0" class="bg-white rounded-lg shadow-lg p-8 text-center">
          <div class="text-6xl mb-4">👥</div>
          <h3 class="text-2xl font-bold text-gray-800 mb-2">No tienes amigos agregados</h3>
          <p class="text-gray-600 mb-6">Agrega tu primer amigo para comenzar a jugar juntos</p>
        </div>

        <div v-else class="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div
            v-for="friend in friendStore.friends"
            :key="friend.id"
            class="bg-white rounded-lg shadow-lg p-6 hover:shadow-xl transition"
          >
            <div class="flex items-start justify-between mb-4">
              <div class="flex items-center gap-4">
                <div class="w-12 h-12 bg-gradient-to-br from-blue-400 to-purple-500 rounded-full flex items-center justify-center text-white text-xl font-bold">
                  {{ friend.username.charAt(0).toUpperCase() }}
                </div>
                <div>
                  <h3 class="font-bold text-lg text-gray-800">{{ friend.username }}</h3>
                  <p v-if="friend.email" class="text-sm text-gray-600">{{ friend.email }}</p>
                  <p :class="friend.status === 'online' ? 'text-green-600' : 'text-gray-600'" class="text-xs font-semibold mt-1">
                    {{ friend.status === 'online' ? '🟢 En línea' : '⚫ Fuera de línea' }}
                  </p>
                </div>
              </div>
              <button
                @click="removeFriend(friend.id)"
                class="text-red-600 hover:text-red-800 font-bold text-xl"
              >
                ✕
              </button>
            </div>
            
            <p class="text-xs text-gray-500 mb-4">
              Agregado: {{ new Date(friend.addedAt).toLocaleDateString() }}
            </p>

            <div class="flex gap-2">
              <button
                @click="battleWithFriend(friend)"
                class="flex-1 bg-red-600 hover:bg-red-700 text-white font-bold py-2 rounded-lg transition text-sm"
              >
                Batalla
              </button>
              <button
                @click="toggleFriendStatus(friend)"
                class="flex-1 bg-gray-600 hover:bg-gray-700 text-white font-bold py-2 rounded-lg transition text-sm"
              >
                Cambiar Estado
              </button>
            </div>
          </div>
        </div>
      </div>

      <!-- Friend Requests -->
      <div v-else-if="activeTab === 'requests'">
        <div v-if="friendStore.getPendingRequests().length === 0" class="bg-white rounded-lg shadow-lg p-8 text-center">
          <div class="text-6xl mb-4">📬</div>
          <h3 class="text-2xl font-bold text-gray-800 mb-2">No tienes solicitudes pendientes</h3>
          <p class="text-gray-600">Cuando recibas solicitudes, aparecerán aquí</p>
        </div>

        <div v-else class="space-y-4">
          <div
            v-for="request in friendStore.getPendingRequests()"
            :key="request.id"
            class="bg-white rounded-lg shadow-lg p-6 hover:shadow-xl transition"
          >
            <div class="flex items-center justify-between mb-4">
              <div class="flex items-center gap-4">
                <div class="w-12 h-12 bg-gradient-to-br from-yellow-400 to-orange-500 rounded-full flex items-center justify-center text-white text-xl font-bold">
                  {{ request.username.charAt(0).toUpperCase() }}
                </div>
                <div>
                  <h3 class="font-bold text-lg text-gray-800">{{ request.username }}</h3>
                  <p class="text-sm text-gray-600">
                    Solicitud enviada: {{ new Date(request.sentAt).toLocaleDateString() }}
                  </p>
                </div>
              </div>
            </div>

            <div class="flex gap-3">
              <button
                @click="acceptRequest(request.id)"
                class="flex-1 bg-green-600 hover:bg-green-700 text-white font-bold py-2 rounded-lg transition"
              >
                Aceptar
              </button>
              <button
                @click="rejectRequest(request.id)"
                class="flex-1 bg-red-600 hover:bg-red-700 text-white font-bold py-2 rounded-lg transition"
              >
                Rechazar
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { useFriendStore } from '@/stores/friendStore'
import { useRouter } from 'vue-router'

const friendStore = useFriendStore()
const router = useRouter()

const activeTab = ref('friends')
const newFriendUsername = ref('')
const newFriendEmail = ref('')

const addFriend = () => {
  if (newFriendUsername.value.trim()) {
    const friend = friendStore.addFriend({
      username: newFriendUsername.value,
      email: newFriendEmail.value
    })
    
    if (friend) {
      newFriendUsername.value = ''
      newFriendEmail.value = ''
      alert(`¡${friend.username} ha sido agregado como amigo!`)
    } else {
      alert('Este amigo ya existe')
    }
  }
}

const removeFriend = (friendId) => {
  if (confirm('¿Estás seguro de que deseas eliminar este amigo?')) {
    friendStore.removeFriend(friendId)
  }
}

const acceptRequest = (requestId) => {
  friendStore.acceptFriendRequest(requestId)
  alert('Solicitud aceptada')
}

const rejectRequest = (requestId) => {
  friendStore.rejectFriendRequest(requestId)
}

const battleWithFriend = (friend) => {
  alert(`¡Batalla contra ${friend.username} iniciada! (Función en desarrollo)`)
  router.push('/battles')
}

const toggleFriendStatus = (friend) => {
  const newStatus = friend.status === 'online' ? 'offline' : 'online'
  friendStore.setFriendStatus(friend.id, newStatus)
}
</script>

<style scoped>
</style>
