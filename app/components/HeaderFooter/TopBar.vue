<script setup>
const authStore = useAuthStore()

const displayAvatar = computed(() => {
  // 1. Uploaded avatar (highest priority)
  if (authStore.profile?.avatar_url) {
    return authStore.profile.avatar_url
  }

  // 2. Google / OAuth avatar
  if (authStore.user?.user_metadata?.avatar_url) {
    return authStore.user.user_metadata.avatar_url
  }

  // 3. No avatar
  return null
})
</script>

<template>
        <!-- Sticky Header -->
    <header class="sticky top-0 z-40 bg-white shadow-sm">
      <!-- Top bar -->
      <div class="flex items-center justify-between px-4 py-3">
        <!-- Logo -->
        <NuxtLink to="/" class="flex items-center gap-2">
          <Icon name="mdi:dice-multiple" class="h-8 w-8 text-indigo-600" />
          <span class="text-xl font-bold text-gray-900 hidden sm:block">BoardGame Tracker</span>
        </NuxtLink>

        <!-- Profile icon -->

   

        <NuxtLink to="/profile" class="p-2 rounded-full hover:bg-gray-100 transition-colors">
          <div   
          
            class="w-8 h-8 rounded-full bg-gray-200 flex items-center justify-center overflow-hidden"
          >
            <AvatarImage />
          </div>
        </NuxtLink>
      </div>

      <!-- Search bar -->
      <!-- <div class="px-4 pb-3">
        <div class="flex gap-2">
          <SearchBar 
            v-model="searchQuery" 
            class="flex-1"
            :results="searchResults"
            :loading="searchLoading"
            :show-results="true"
            @search="handleSearch"
            @select="handleSelectGame"
            @view-all="handleViewAllResults"
          />
          <button
            type="button"
            class="flex items-center gap-1 px-3 py-2.5 bg-gray-100 rounded-xl text-sm font-medium text-gray-700 hover:bg-gray-200 transition-colors"
            @click="openFilters"
          >
            <Icon name="mdi:filter-variant" class="h-5 w-5" />
            <span class="hidden sm:inline">Filters</span>
          </button>
        </div>
      </div> -->

      <!-- Active Session Banner -->
      <!-- <ActiveSessionBanner /> -->
    </header>
</template>