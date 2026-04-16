export default defineNuxtPlugin(async () => {
  console.log('Initializing auth plugin')

  const authStore = useAuthStore()

  if (!authStore.initialized) {
    await authStore.initialize()
  }

  console.log('Auth plugin initialized')
})