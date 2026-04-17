<script setup>
import AlertGlobalToast from '~/components/Alert/GlobalToast.vue'
// import { useBggApi } from '~/composables/useBggApi'
// import { parseBggSearchResponse } from '~/utils/bggParser'

const route = useRoute()
const router = useRouter()

const authStore = useAuthStore()

// const searchQuery = ref('')
// const searchResults = ref([])
// const searchLoading = ref(false)
// const isFilterOpen = ref(false)
// const filters = ref({
//   playerCount: null,
//   playTime: null,
//   minRating: 0
// })

// function openFilters() {
//   isFilterOpen.value = true
// }

// function closeFilters() {
//   isFilterOpen.value = false
// }

// Real search using BGG API - always dropdown behavior
// async function handleSearch(query) {
//   // Always fetch dropdown results, regardless of current page
//   if (!query.trim()) {
//     searchResults.value = []
//     return
//   }
  
//   searchLoading.value = true
  
//   try {
//     const { searchItems } = useBggApi()
//     const response = await searchItems({
//       query: query.trim(),
//       type: 'boardgame'
//     })
    
//     // Parse XML response and transform to SearchResult format
//     const transformedResults = parseBggSearchResponse(response.data || response)
//     // console.log('Parsed BGG results:', transformedResults)
    
//     searchResults.value = transformedResults
//   } catch (error) {
//     console.error('Search error:', error)
//     searchResults.value = []
//   } finally {
//     searchLoading.value = false
//   }
// }

// function handleSelectGame(result) {
//   // Navigate to game detail page (or handle as needed)
//   navigateTo(`/game/${result.id}`)
//   searchQuery.value = ''
//   searchResults.value = []
// }

// function handleViewAllResults() {
//   // Navigate to search page with current query
//   navigateTo(`/search?q=${encodeURIComponent(searchQuery.value)}`)
// }

// function handleApplyFilters(newFilters) {
//   filters.value = newFilters
// }
</script>

<template>
  <div class="min-h-screen bg-gray-50 pb-16 md:pb-0 max-w-7xl mx-auto">
    <!-- Top Bar -->
    <HeaderFooterTopBar />

    <!-- Desktop/Tablet Navbar -->
  <HeaderFooterNavBar />

    <!-- Main content -->
    <main class="min-h-[calc(100vh-180px)]">
      <slot />
    </main>

    <!-- Bottom Mobile Navigation -->
    <HeaderFooterBottomNavBar />

    
    <!-- <FilterDrawer 
      :is-open="isFilterOpen" 
      @close="closeFilters"
      @apply-filters="handleApplyFilters"
    /> -->

    <!-- Global Session Modal (for resuming sessions from banner) -->
    <!-- <GlobalSessionModal /> -->

    <!-- Global Toast Notification -->
    <AlertGlobalToast />
  </div>
</template>
