import { defineStore } from 'pinia'
import { ref } from 'vue'

export const useFriendStore = defineStore('friend', () => {
  const friends = ref([])
  const friendRequests = ref([])

  // Cargar amigos desde localStorage
  function loadFriends() {
    const saved = localStorage.getItem('pokemonFriends')
    if (saved) {
      friends.value = JSON.parse(saved)
    }
  }

  // Cargar solicitudes de amistad desde localStorage
  function loadFriendRequests() {
    const saved = localStorage.getItem('pokemonFriendRequests')
    if (saved) {
      friendRequests.value = JSON.parse(saved)
    }
  }

  // Guardar amigos en localStorage
  function saveFriends() {
    localStorage.setItem('pokemonFriends', JSON.stringify(friends.value))
  }

  // Guardar solicitudes de amistad
  function saveFriendRequests() {
    localStorage.setItem('pokemonFriendRequests', JSON.stringify(friendRequests.value))
  }

  // Agregar amigo
  function addFriend(friendData) {
    if (!friends.value.find(f => f.id === friendData.id || f.username === friendData.username)) {
      const friend = {
        id: Date.now(),
        username: friendData.username,
        email: friendData.email || '',
        addedAt: new Date().toISOString(),
        status: 'online' // online, offline, away
      }
      friends.value.push(friend)
      saveFriends()
      return friend
    }
    return null
  }

  // Eliminar amigo
  function removeFriend(friendId) {
    friends.value = friends.value.filter(f => f.id !== friendId)
    saveFriends()
  }

  // Enviar solicitud de amistad
  function sendFriendRequest(username) {
    if (!friendRequests.value.find(r => r.username === username)) {
      const request = {
        id: Date.now(),
        username,
        status: 'pending', // pending, accepted, rejected
        sentAt: new Date().toISOString()
      }
      friendRequests.value.push(request)
      saveFriendRequests()
      return request
    }
    return null
  }

  // Aceptar solicitud de amistad
  function acceptFriendRequest(requestId) {
    const request = friendRequests.value.find(r => r.id === requestId)
    if (request) {
      request.status = 'accepted'
      addFriend({ username: request.username })
      saveFriendRequests()
      return true
    }
    return false
  }

  // Rechazar solicitud de amistad
  function rejectFriendRequest(requestId) {
    const request = friendRequests.value.find(r => r.id === requestId)
    if (request) {
      request.status = 'rejected'
      saveFriendRequests()
      return true
    }
    return false
  }

  // Cambiar estado del amigo
  function setFriendStatus(friendId, status) {
    const friend = friends.value.find(f => f.id === friendId)
    if (friend) {
      friend.status = status
      saveFriends()
    }
  }

  // Obtener solicitudes pendientes
  function getPendingRequests() {
    return friendRequests.value.filter(r => r.status === 'pending')
  }

  // Inicializar
  loadFriends()
  loadFriendRequests()

  return {
    friends,
    friendRequests,
    addFriend,
    removeFriend,
    sendFriendRequest,
    acceptFriendRequest,
    rejectFriendRequest,
    setFriendStatus,
    getPendingRequests,
  }
})
