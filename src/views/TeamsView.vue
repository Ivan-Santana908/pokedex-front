<template>
  <div class="min-h-screen bg-gray-50">
    <div class="max-w-7xl mx-auto px-4 py-8">
      <h1 class="text-4xl font-bold text-gray-800 mb-8">Mis Equipos</h1>

      <div class="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <!-- Left: Current Team Builder -->
        <div class="lg:col-span-2">
          <div class="bg-white rounded-lg shadow-lg p-6">
            <h2 class="text-2xl font-bold text-gray-800 mb-4">Equipo Actual</h2>
            
            <!-- Team Progress -->
            <div class="mb-6">
              <div class="flex justify-between mb-2">
                <span class="text-gray-700 font-semibold">Pokémon Seleccionados</span>
                <span class="text-gray-700 font-semibold">{{ teamStore.currentTeam.length }}/{{ teamStore.maxTeamSize }}</span>
              </div>
              <div class="w-full bg-gray-200 rounded-full h-3">
                <div
                  class="bg-red-600 h-3 rounded-full transition-all duration-300"
                  :style="{ width: `${(teamStore.currentTeam.length / teamStore.maxTeamSize) * 100}%` }"
                ></div>
              </div>
            </div>

            <!-- Selected Pokemon -->
            <div class="grid grid-cols-2 sm:grid-cols-3 gap-4 mb-6">
              <div
                v-for="(pokemon, index) in teamStore.currentTeam"
                :key="pokemon.id"
                class="relative bg-gradient-to-br from-red-100 to-yellow-100 rounded-lg p-4 text-center group"
              >
                <img
                  :src="pokemon.sprites.other['official-artwork'].front_default || pokemon.sprites.front_default"
                  :alt="pokemon.name"
                  class="w-20 h-20 mx-auto object-contain mb-2"
                />
                <p class="text-sm font-bold capitalize text-gray-800">{{ pokemon.name }}</p>
                <p class="text-xs text-gray-600">Slot {{ index + 1 }}</p>
                <button
                  @click="removeFromTeam(pokemon.id)"
                  class="absolute -top-2 -right-2 bg-red-500 hover:bg-red-600 text-white rounded-full w-6 h-6 flex items-center justify-center text-xs font-bold opacity-0 group-hover:opacity-100 transition"
                >
                  ✕
                </button>
              </div>

              <!-- Empty Slots -->
              <div
                v-for="i in (teamStore.maxTeamSize - teamStore.currentTeam.length)"
                :key="`empty-${i}`"
                class="bg-gray-100 border-2 border-dashed border-gray-300 rounded-lg p-4 flex items-center justify-center"
              >
                <span class="text-gray-400 text-xl">+</span>
              </div>
            </div>

            <!-- Team Actions -->
            <div class="space-y-3 mb-6">
              <button
                @click="showTeamBuilder"
                class="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-2 rounded-lg transition"
              >
                Agregar Pokémon
              </button>
              <button
                @click="generateRandomTeam"
                class="w-full bg-purple-600 hover:bg-purple-700 text-white font-bold py-2 rounded-lg transition"
              >
                Generar Equipo Aleatorio
              </button>
              <button
                @click="showSaveDialog"
                :disabled="!teamStore.isTeamComplete"
                :class="teamStore.isTeamComplete ? 'bg-green-600 hover:bg-green-700' : 'bg-gray-400 cursor-not-allowed'"
                class="w-full text-white font-bold py-2 rounded-lg transition"
              >
                Guardar Equipo
              </button>
              <button
                @click="teamStore.clearCurrentTeam"
                class="w-full bg-gray-600 hover:bg-gray-700 text-white font-bold py-2 rounded-lg transition"
              >
                Limpiar Equipo
              </button>
            </div>

            <!-- Info -->
            <div class="bg-blue-50 border border-blue-200 rounded-lg p-4">
              <p class="text-blue-800">
                <span class="font-bold">💡</span>
                Necesitas {{ teamStore.pokemonNeeded }} Pokémon más para completar tu equipo
              </p>
            </div>
          </div>
        </div>

        <!-- Right: Saved Teams -->
        <div>
          <div class="bg-white rounded-lg shadow-lg p-6">
            <h2 class="text-2xl font-bold text-gray-800 mb-4">Equipos Guardados</h2>
            
            <div v-if="teamStore.teams.length === 0" class="text-center py-8">
              <p class="text-gray-600 mb-4">No tienes equipos guardados</p>
              <p class="text-sm text-gray-500">¡Crea y guarda tu primer equipo!</p>
            </div>

            <div v-else class="space-y-3 max-h-[60vh] overflow-y-auto">
              <div
                v-for="team in teamStore.teams"
                :key="team.id"
                class="bg-gray-100 rounded-lg p-3 hover:bg-gray-200 transition cursor-pointer"
              >
                <div class="flex justify-between items-start mb-2">
                  <h3 class="font-bold text-gray-800">{{ team.name }}</h3>
                  <button
                    @click="deleteTeam(team.id)"
                    class="text-red-600 hover:text-red-800 font-bold"
                  >
                    🗑️
                  </button>
                </div>
                <p class="text-xs text-gray-600 mb-2">
                  Creado: {{ new Date(team.createdAt).toLocaleDateString() }}
                </p>
                <div class="flex gap-1 mb-2 flex-wrap">
                  <img
                    v-for="pokemon in team.pokemon"
                    :key="pokemon.id"
                    :src="pokemon.sprites.other['official-artwork'].front_default || pokemon.sprites.front_default"
                    :alt="pokemon.name"
                    class="w-8 h-8 object-contain bg-white rounded p-0.5"
                    :title="pokemon.name"
                  />
                </div>
                <button
                  @click="loadTeamForBattle(team.id)"
                  class="w-full bg-blue-500 hover:bg-blue-600 text-white text-xs font-bold py-1 rounded transition"
                >
                  Cargar
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Pokemon Builder Modal -->
      <teleport to="body">
        <div v-if="teamBuilderOpen" class="fixed inset-0 bg-black bg-opacity-50 z-50 p-4">
          <div class="bg-white rounded-lg max-w-4xl w-full mx-auto max-h-[90vh] overflow-y-auto">
            <div class="flex justify-between items-center p-6 border-b sticky top-0 bg-white">
              <h3 class="text-2xl font-bold">Selecciona Pokémon</h3>
              <button
                @click="teamBuilderOpen = false"
                class="text-gray-600 hover:text-gray-900 text-2xl"
              >
                ✕
              </button>
            </div>

            <!-- Search in modal -->
            <div class="p-6 border-b bg-gray-50">
              <input
                v-model="searchQuery"
                type="text"
                placeholder="Buscar Pokémon..."
                class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:border-blue-600"
              />
            </div>

            <!-- Pokemon Grid -->
            <div class="p-6 grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
              <div
                v-for="pokemon in availablePokemon"
                :key="pokemon.id"
                @click="addToTeam(pokemon)"
                class="bg-gray-100 hover:bg-gray-200 rounded-lg p-3 text-center cursor-pointer transition"
              >
                <img
                  :src="pokemon.sprites.other['official-artwork'].front_default || pokemon.sprites.front_default"
                  :alt="pokemon.name"
                  class="w-20 h-20 mx-auto object-contain mb-2"
                />
                <p class="text-sm font-bold capitalize text-gray-800">{{ pokemon.name }}</p>
              </div>
            </div>
          </div>
        </div>
      </teleport>

      <!-- Save Team Dialog -->
      <teleport to="body">
        <div v-if="saveDialogOpen" class="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4">
          <div class="bg-white rounded-lg p-6 max-w-sm w-full">
            <h3 class="text-2xl font-bold mb-4">Guardar Equipo</h3>
            <input
              v-model="teamName"
              type="text"
              placeholder="Nombre del equipo"
              class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:border-blue-600 mb-4"
            />
            <div class="flex gap-3">
              <button
                @click="saveTeam"
                class="flex-1 bg-green-600 hover:bg-green-700 text-white font-bold py-2 rounded-lg transition"
              >
                Guardar
              </button>
              <button
                @click="saveDialogOpen = false"
                class="flex-1 bg-gray-500 hover:bg-gray-600 text-white font-bold py-2 rounded-lg transition"
              >
                Cancelar
              </button>
            </div>
          </div>
        </div>
      </teleport>
    </div>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import { useTeamStore } from '@/stores/teamStore'
import { usePokemonStore } from '@/stores/pokemonStore'

const teamStore = useTeamStore()
const pokemonStore = usePokemonStore()
const teamBuilderOpen = ref(false)
const saveDialogOpen = ref(false)
const teamName = ref('')
const searchQuery = ref('')

const availablePokemon = computed(() => {
  let result = pokemonStore.allPokemon
  
  if (searchQuery.value) {
    result = result.filter(p => p.name.toLowerCase().includes(searchQuery.value.toLowerCase()))
  }
  
  // Filtrar pokemon ya en el equipo
  result = result.filter(p => !teamStore.currentTeam.find(tp => tp.id === p.id))
  
  return result
})

const showTeamBuilder = async () => {
  if (pokemonStore.allPokemon.length === 0) {
    await pokemonStore.fetchAllPokemon()
  }
  teamBuilderOpen.value = true
}

const addToTeam = (pokemon) => {
  const added = teamStore.addToCurrentTeam(pokemon)
  if (added && teamStore.isTeamComplete) {
    teamBuilderOpen.value = false
  }
}

const removeFromTeam = (pokemonId) => {
  teamStore.removeFromCurrentTeam(pokemonId)
}

const generateRandomTeam = async () => {
  await teamStore.generateRandomTeam()
}

const showSaveDialog = () => {
  teamName.value = ''
  saveDialogOpen.value = true
}

const saveTeam = () => {
  if (teamName.value.trim()) {
    teamStore.saveCurrentTeam(teamName.value)
    saveDialogOpen.value = false
    teamStore.clearCurrentTeam()
  }
}

const deleteTeam = (teamId) => {
  if (confirm('¿Estás seguro de que deseas eliminar este equipo?')) {
    teamStore.deleteTeam(teamId)
  }
}

const loadTeamForBattle = (teamId) => {
  const team = teamStore.loadTeam(teamId)
  if (team) {
    // Aquí podrías navegar a batallas si lo deseas
    alert(`Equipo "${team.name}" cargado`)
  }
}

// Eliminado onMounted para evitar carga innecesaria
// Los pokémon se cargarán solo cuando el usuario abra el modal o genere equipo aleatorio
</script>

<style scoped>
</style>
