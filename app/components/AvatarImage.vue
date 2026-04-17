<script setup>
const authStore = useAuthStore()
const props = defineProps({
  src: {
    type: String,
    required: true
  },
  classes: {
    type: String
  }
})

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
  <img 
    v-if="displayAvatar" 
    :src="displayAvatar" 
    :alt="displayAvatar ? 'User avatar' : 'No avatar'"
    :class="props.classes"
  />
  <Icon 
    v-else
    name="mdi:account" 
    class="w-7 h-7 text-gray-600"
  />
</template>