export default defineNuxtRouteMiddleware(async (to) => {
  const authStore = useAuthStore()

  // Initialize store if not already initialized
  if (!authStore.initialized) {
    await authStore.initialize()
  }

  // Let auth middleware handle unauthenticated users
  if (!authStore.user) {
    return
  }

  // Prevent unnecessary checks on profile page
  if (to.path === '/profile') {
    return
  }

  // If no profile, redirect
  if (!authStore.profile) {
    return navigateTo('/profile')
  }

  // If username missing, redirect
  const username = authStore.profile.username
  if (!username || username.trim() === '') {
    return navigateTo('/profile')
  }
})