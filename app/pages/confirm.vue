<script setup>
const authStore = useAuthStore()

onMounted(async () => {
  await authStore.initialize()

  if (authStore.user) {
    console.log('Session confirmed:', authStore.user)

    // If no profile, onboarding will handle redirect later
    await navigateTo('/')
  } else {
    console.log('No session found, redirecting to auth')
    await navigateTo('/auth')
  }
})
</script>

<template>
  <div class="text-center mt-10">
    <p class="text-gray-600">Confirming your account...</p>
  </div>
</template>