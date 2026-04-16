<script setup>
const authStore = useAuthStore()

onMounted(async () => {
  console.log('Confirm page loaded')

  // Give Supabase time to restore session from URL
  await new Promise(resolve => setTimeout(resolve, 500))

  await authStore.initialize()

  if (authStore.user) {
    console.log('Session confirmed:', authStore.user)

    // Let middleware handle profile logic
    await navigateTo('/')
  } else {
    console.log('No session found, redirecting to auth')
    await navigateTo('/auth')
  }
})
</script>