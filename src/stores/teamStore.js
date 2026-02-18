import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { usePokemonStore } from './pokemonStore'

export const useTeamStore = defineStore('team', () => {
  const teams = ref([])
  const currentTeam = ref([])
  const maxTeamSize = 6

  // Cargar equipos desde localStorage
  function loadTeams() {
    const saved = localStorage.getItem('pokemonTeams')
    if (saved) {
      teams.value = JSON.parse(saved)
    }
  }

  // Guardar equipos en localStorage
  function saveTeams() {
    localStorage.setItem('pokemonTeams', JSON.stringify(teams.value))
  }

  // Agregar pokemon al equipo actual
  function addToCurrentTeam(pokemon) {
    if (currentTeam.value.length < maxTeamSize) {
      if (!currentTeam.value.find(p => p.id === pokemon.id)) {
        currentTeam.value.push({
          ...pokemon,
          addedAt: new Date().getTime()
        })
        return true
      }
    }
    return false
  }

  // Remover pokemon del equipo actual
  function removeFromCurrentTeam(pokemonId) {
    currentTeam.value = currentTeam.value.filter(p => p.id !== pokemonId)
  }

  // Limpiar equipo actual
  function clearCurrentTeam() {
    currentTeam.value = []
  }

  // Generar equipo aleatorio
  async function generateRandomTeam() {
    const pokemonStore = usePokemonStore()
    
    clearCurrentTeam()
    
    // Generar IDs aleatorios entre 1 y 151 (primera generación)
    // Puedes cambiar 151 a 1025 para incluir todas las generaciones
    const maxPokemonId = 151
    const randomIds = new Set()
    
    // Generar 6 IDs únicos aleatorios
    while (randomIds.size < maxTeamSize) {
      const randomId = Math.floor(Math.random() * maxPokemonId) + 1
      randomIds.add(randomId)
    }
    
    // Cargar los pokémon de la API
    try {
      const pokemonPromises = Array.from(randomIds).map(id => 
        pokemonStore.getPokemonDetails(id)
      )
      
      const loadedPokemon = await Promise.all(pokemonPromises)
      currentTeam.value = loadedPokemon.filter(p => p !== null && p !== undefined)
    } catch (err) {
      console.error('Error generando equipo aleatorio:', err)
    }
  }

  // Guardar equipo actual
  function saveCurrentTeam(teamName) {
    if (currentTeam.value.length === 0) return false
    
    const team = {
      id: Date.now(),
      name: teamName || `Team ${teams.value.length + 1}`,
      pokemon: currentTeam.value,
      createdAt: new Date().toISOString()
    }
    
    teams.value.push(team)
    saveTeams()
    return team
  }

  // Eliminar equipo guardado
  function deleteTeam(teamId) {
    teams.value = teams.value.filter(t => t.id !== teamId)
    saveTeams()
  }

  // Cargar equipo guardado
  function loadTeam(teamId) {
    const team = teams.value.find(t => t.id === teamId)
    if (team) {
      currentTeam.value = [...team.pokemon]
      return team
    }
    return null
  }

  // Actualizar nombre del equipo
  function updateTeamName(teamId, newName) {
    const team = teams.value.find(t => t.id === teamId)
    if (team) {
      team.name = newName
      saveTeams()
    }
  }

  // Verificar si está completo
  const isTeamComplete = computed(() => currentTeam.value.length === maxTeamSize)

  // Contar pokemon faltantes
  const pokemonNeeded = computed(() => maxTeamSize - currentTeam.value.length)

  // Inicializar
  loadTeams()

  return {
    teams,
    currentTeam,
    maxTeamSize,
    isTeamComplete,
    pokemonNeeded,
    addToCurrentTeam,
    removeFromCurrentTeam,
    clearCurrentTeam,
    generateRandomTeam,
    saveCurrentTeam,
    deleteTeam,
    loadTeam,
    updateTeamName,
  }
})
