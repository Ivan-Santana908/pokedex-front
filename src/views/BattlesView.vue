<template>
  <div class="min-h-screen bg-gradient-to-b from-purple-100 to-pink-100">
    <div class="max-w-7xl mx-auto px-4 py-8">
      <h1 class="text-4xl font-bold text-gray-800 mb-8">Batallas Pokémon</h1>

      <!-- Battle Mode Selection -->
      <div v-if="!battleStarted" class="grid grid-cols-1 md:grid-cols-2 gap-8 mb-8">
        <!-- Battle vs Machine -->
        <div class="bg-white rounded-lg shadow-lg p-8 border-4 border-red-500">
          <div class="text-6xl mb-4 text-center">🤖</div>
          <h2 class="text-3xl font-bold text-gray-800 mb-4 text-center">Batalla contra Máquina</h2>
          <p class="text-gray-600 mb-6 text-center">
            Entiéndete en batalla contra una inteligencia artificial controlada por la máquina
          </p>
          <button
            @click="startBattleVsMachine"
            :disabled="teamStore.currentTeam.length === 0"
            :class="teamStore.currentTeam.length === 0 ? 'bg-gray-400 cursor-not-allowed' : 'bg-red-600 hover:bg-red-700'"
            class="w-full text-white font-bold py-3 rounded-lg transition text-lg"
          >
            {{ teamStore.currentTeam.length === 0 ? 'Crea un Equipo Primero' : 'Comenzar Batalla' }}
          </button>
        </div>

        <!-- Battle vs Friend -->
        <div class="bg-white rounded-lg shadow-lg p-8 border-4 border-blue-500">
          <div class="text-6xl mb-4 text-center">👥</div>
          <h2 class="text-3xl font-bold text-gray-800 mb-4 text-center">Batalla contra Amigo</h2>
          <p class="text-gray-600 mb-6 text-center">
            Desafía a uno de tus amigos en una batalla épica
          </p>
          <select
            v-model="selectedFriend"
            class="w-full px-4 py-2 border border-gray-300 rounded-lg mb-4 focus:outline-none focus:border-blue-600"
          >
            <option value="">Selecciona un amigo...</option>
            <option v-for="friend in friendStore.friends" :key="friend.id" :value="friend.id">
              {{ friend.username }}
            </option>
          </select>
          <button
            @click="startBattleVsFriend"
            :disabled="!selectedFriend || teamStore.currentTeam.length === 0"
            :class="!selectedFriend || teamStore.currentTeam.length === 0 ? 'bg-gray-400 cursor-not-allowed' : 'bg-blue-600 hover:bg-blue-700'"
            class="w-full text-white font-bold py-3 rounded-lg transition text-lg"
          >
            {{ !selectedFriend || teamStore.currentTeam.length === 0 ? 'Configura tu Equipo' : 'Desafiar Amigo' }}
          </button>
        </div>
      </div>

      <!-- Info Section -->
      <div v-if="!battleStarted" class="bg-white rounded-lg shadow-lg p-6 mb-8">
        <h3 class="text-2xl font-bold text-gray-800 mb-4">Tu Equipo Actual</h3>
        
        <div v-if="teamStore.currentTeam.length === 0" class="text-center py-8">
          <p class="text-gray-600 mb-4">No tienes un equipo seleccionado</p>
          <router-link
            to="/teams"
            class="inline-block bg-blue-600 hover:bg-blue-700 text-white font-bold py-2 px-6 rounded-lg transition"
          >
            Ir a Equipos
          </router-link>
        </div>

        <div v-else>
          <div class="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-4 mb-6">
            <div
              v-for="pokemon in teamStore.currentTeam"
              :key="pokemon.id"
              class="bg-gradient-to-br from-red-100 to-yellow-100 rounded-lg p-3 text-center"
            >
              <img
                :src="pokemon.sprites.other['official-artwork'].front_default || pokemon.sprites.front_default"
                :alt="pokemon.name"
                class="w-16 h-16 mx-auto object-contain mb-2"
              />
              <p class="text-xs font-bold capitalize text-gray-800">{{ pokemon.name }}</p>
              <p class="text-xs text-gray-600">HP: {{ pokemon.stats[0].base_stat }}</p>
            </div>
          </div>
          
          <div class="bg-blue-50 border border-blue-200 rounded-lg p-4">
            <p class="text-blue-800">
              <span class="font-bold">✓</span>
              Tu equipo está listo para la batalla
            </p>
          </div>
        </div>
      </div>

      <!-- Battle Simulator -->
      <div v-else class="bg-white rounded-lg shadow-lg p-6">
        <div class="flex justify-between items-center mb-6">
          <h2 class="text-2xl font-bold text-gray-800">
            {{ battleMode === 'machine' ? 'Batalla vs Máquina' : `Batalla vs ${opponentName}` }}
          </h2>
          <button
            @click="endBattle"
            class="bg-gray-600 hover:bg-gray-700 text-white font-bold py-2 px-4 rounded-lg transition"
          >
            Salir de Batalla
          </button>
        </div>

        <!-- Battle Battlefield -->
        <div class="grid grid-cols-1 md:grid-cols-2 gap-8 mb-8">
          <!-- Your Pokemon -->
          <div class="border-2 border-blue-500 rounded-lg p-6 bg-blue-50">
            <h3 class="text-xl font-bold text-gray-800 mb-4 text-center">Tu Pokémon</h3>
            <div class="text-center mb-6">
              <img
                :src="currentPlayerPokemon.sprites.other['official-artwork'].front_default || currentPlayerPokemon.sprites.front_default"
                :alt="currentPlayerPokemon.name"
                class="w-48 h-48 object-contain mx-auto mb-4"
              />
              <p class="text-2xl font-bold capitalize text-gray-800">{{ currentPlayerPokemon.name }}</p>
              <div class="mt-4">
                <div class="flex justify-between mb-2">
                  <span class="font-semibold">HP</span>
                  <span>{{ playerHP }}/{{ currentPlayerPokemon.stats[0].base_stat }}</span>
                </div>
                <div class="w-full bg-gray-300 rounded-full h-4">
                  <div
                    class="bg-red-600 h-4 rounded-full transition-all duration-300"
                    :style="{ width: `${(playerHP / currentPlayerPokemon.stats[0].base_stat) * 100}%` }"
                  ></div>
                </div>
              </div>
            </div>
          </div>

          <!-- Opponent Pokemon -->
          <div class="border-2 border-red-500 rounded-lg p-6 bg-red-50">
            <h3 class="text-xl font-bold text-gray-800 mb-4 text-center">Pokémon Oponente</h3>
            <div class="text-center mb-6">
              <img
                :src="currentOpponentPokemon.sprites.other['official-artwork'].front_default || currentOpponentPokemon.sprites.front_default"
                :alt="currentOpponentPokemon.name"
                class="w-48 h-48 object-contain mx-auto mb-4"
              />
              <p class="text-2xl font-bold capitalize text-gray-800">{{ currentOpponentPokemon.name }}</p>
              <div class="mt-4">
                <div class="flex justify-between mb-2">
                  <span class="font-semibold">HP</span>
                  <span>{{ opponentHP }}/{{ currentOpponentPokemon.stats[0].base_stat }}</span>
                </div>
                <div class="w-full bg-gray-300 rounded-full h-4">
                  <div
                    class="bg-red-600 h-4 rounded-full transition-all duration-300"
                    :style="{ width: `${(opponentHP / currentOpponentPokemon.stats[0].base_stat) * 100}%` }"
                  ></div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- Battle Log -->
        <div class="bg-gray-100 rounded-lg p-4 mb-6 h-32 overflow-y-auto border border-gray-300">
          <p v-for="(log, index) in battleLog" :key="index" class="text-sm text-gray-700 mb-1">
            • {{ log }}
          </p>
        </div>

        <!-- Actions -->
        <div v-if="!battleEnded" class="grid grid-cols-2 gap-4">
          <button
            v-for="move in getAvailableMoves()"
            :key="move.stat.name"
            @click="performAttack(move)"
            class="bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 rounded-lg transition"
          >
            {{ move.stat.name }}
          </button>
        </div>

        <!-- Battle Result -->
        <div v-else class="text-center py-8">
          <h3 class="text-4xl font-bold mb-4" :class="playerWon ? 'text-green-600' : 'text-red-600'">
            {{ playerWon ? '¡Victoria!' : '¡Derrota!' }}
          </h3>
          <button
            @click="resetBattle"
            class="bg-blue-600 hover:bg-blue-700 text-white font-bold py-2 px-6 rounded-lg transition"
          >
            Nueva Batalla
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useTeamStore } from '@/stores/teamStore'
import { useFriendStore } from '@/stores/friendStore'

const teamStore = useTeamStore()
const friendStore = useFriendStore()

// Battle State
const battleStarted = ref(false)
const battleEnded = ref(false)
const battleMode = ref(null) // 'machine' or 'friend'
const selectedFriend = ref('')
const opponentName = ref('')
const battleLog = ref([])
const playerHP = ref(0)
const opponentHP = ref(0)
const playerWon = ref(false)
const currentPlayerPokemonIndex = ref(0)
const currentOpponentPokemonIndex = ref(0)
const opponentTeam = ref([])

const currentPlayerPokemon = computed(() => {
  return teamStore.currentTeam[currentPlayerPokemonIndex.value] || {}
})

const currentOpponentPokemon = computed(() => {
  return opponentTeam.value[currentOpponentPokemonIndex.value] || {}
})

const getAvailableMoves = () => {
  if (!currentPlayerPokemon.value.stats) return []
  return currentPlayerPokemon.value.stats.slice(1, 5).map((stat, index) => ({
    stat,
    damage: Math.floor(Math.random() * 50) + 20
  }))
}

const performAttack = (move) => {
  if (battleEnded.value) return

  const playerDamage = move.damage + Math.floor(Math.random() * 20)
  opponentHP.value = Math.max(0, opponentHP.value - playerDamage)
  battleLog.value.push(`Tu ${currentPlayerPokemon.value.name} usó un ataque. ¡${playerDamage} de daño!`)

  if (opponentHP.value <= 0) {
    battleLog.value.push(`¡${currentOpponentPokemon.value.name} ha sido derrotado!`)
    
    if (currentOpponentPokemonIndex.value < opponentTeam.value.length - 1) {
      currentOpponentPokemonIndex.value++
      opponentHP.value = opponentTeam.value[currentOpponentPokemonIndex.value].stats[0].base_stat
      battleLog.value.push(`El oponente envió a ${currentOpponentPokemon.value.name}`)
    } else {
      battleEnded.value = true
      playerWon.value = true
      battleLog.value.push('¡Ganaste la batalla! 🎉')
    }
    return
  }

  // Opponent Attack
  setTimeout(() => {
    const opponentMoves = currentOpponentPokemon.value.stats.slice(1, 5)
    const randomMove = opponentMoves[Math.floor(Math.random() * opponentMoves.length)]
    const opponentDamage = Math.floor(Math.random() * 40) + 15

    playerHP.value = Math.max(0, playerHP.value - opponentDamage)
    battleLog.value.push(`${currentOpponentPokemon.value.name} atacó. ¡${opponentDamage} de daño!`)

    if (playerHP.value <= 0) {
      battleLog.value.push(`¡${currentPlayerPokemon.value.name} ha sido derrotado!`)
      
      if (currentPlayerPokemonIndex.value < teamStore.currentTeam.length - 1) {
        currentPlayerPokemonIndex.value++
        playerHP.value = teamStore.currentTeam[currentPlayerPokemonIndex.value].stats[0].base_stat
        battleLog.value.push(`Enviaste a ${currentPlayerPokemon.value.name}`)
      } else {
        battleEnded.value = true
        playerWon.value = false
        battleLog.value.push('¡Perdiste la batalla! 😢')
      }
    }
  }, 1000)
}

const startBattleVsMachine = () => {
  battleMode.value = 'machine'
  opponentName.value = 'Máquina'
  
  // Generate random opponent team
  opponentTeam.value = []
  for (let i = 0; i < teamStore.currentTeam.length; i++) {
    const randomIndex = Math.floor(Math.random() * teamStore.currentTeam.length)
    const randomPokemon = { ...teamStore.currentTeam[randomIndex] }
    opponentTeam.value.push(randomPokemon)
  }

  battleLog.value = ['¡La batalla comienza!', `Tu equipo vs Equipo de la Máquina`]
  playerHP.value = currentPlayerPokemon.value.stats[0].base_stat
  opponentHP.value = currentOpponentPokemon.value.stats[0].base_stat
  battleStarted.value = true
  battleEnded.value = false
}

const startBattleVsFriend = () => {
  const friend = friendStore.friends.find(f => f.id === parseInt(selectedFriend.value))
  if (!friend) return

  battleMode.value = 'friend'
  opponentName.value = friend.username

  // Generate random opponent team (simulate friend's team)
  opponentTeam.value = []
  for (let i = 0; i < teamStore.currentTeam.length; i++) {
    const randomIndex = Math.floor(Math.random() * teamStore.currentTeam.length)
    const randomPokemon = { ...teamStore.currentTeam[randomIndex] }
    opponentTeam.value.push(randomPokemon)
  }

  battleLog.value = ['¡La batalla comienza!', `Tu equipo vs Equipo de ${friend.username}`]
  playerHP.value = currentPlayerPokemon.value.stats[0].base_stat
  opponentHP.value = currentOpponentPokemon.value.stats[0].base_stat
  battleStarted.value = true
  battleEnded.value = false
}

const endBattle = () => {
  battleStarted.value = false
  battleEnded.value = false
  battleLog.value = []
  currentPlayerPokemonIndex.value = 0
  currentOpponentPokemonIndex.value = 0
  selectedFriend.value = ''
}

const resetBattle = () => {
  currentPlayerPokemonIndex.value = 0
  currentOpponentPokemonIndex.value = 0
  playerHP.value = currentPlayerPokemon.value.stats[0].base_stat
  opponentHP.value = currentOpponentPokemon.value.stats[0].base_stat
  battleEnded.value = false
  battleLog.value.splice(battleLog.value.length - 1, 1)
}

onMounted(() => {
  friendStore.loadFriends()
})
</script>

<style scoped>
</style>
