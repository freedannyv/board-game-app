<script setup>
import { useGlobalToastStore } from '~/stores/globalToast'
import { Country, State, City } from 'country-state-city'

// Page metadata
definePageMeta({
  title: 'Profile',
  description: 'Manage your profile and settings',
  middleware: 'auth'
})

// Store
const authStore = useAuthStore()
const { signOut } = useAuth()

// ==========================
// USER DATA (YOUR ORIGINAL STRUCTURE)
// ==========================
const userData = ref({
  username: '',
  displayName: '',
  bio: '',
  country: '',
  city: '',  
  avatar: null,
  email: '',
  currency: 'USD',
  language: 'en',
  timeFormat: '12h',
  profileVisibility: 'public',
  collectionVisibility: 'public',
  activityVisibility: true,
  emailNotifications: true,
  inAppNotifications: true,
  friendActivity: false,
  wishlistAlerts: true
})

// Loading and error states
const loading = ref(false)
const errorMessage = ref('')

// Username validation
const usernameRegex = /^[a-zA-Z0-9_.]+$/
const usernameError = computed(() => {
  if (!editedProfile.value.username) return ''
  if (editedProfile.value.username.length > 20) {
    return 'Username must be 20 characters or less'
  }
  if (!usernameRegex.test(editedProfile.value.username)) {
    return 'Username can only contain letters, numbers, _ and .'
  }
  return ''
})

// ==========================
// SYNC FROM STORE (SAFE MAPPING)
// ==========================
const syncUserData = () => {
  const user = authStore.user
  const profile = authStore.profile

  // From auth (Supabase)
  if (user) {
    userData.value.email = user.email || ''
    userData.value.avatar = user.user_metadata?.avatar_url || null
  }

  // From profile (your DB)
  if (profile) {
    userData.value.username = profile.username || ''
    userData.value.displayName = profile.full_name || ''
    userData.value.bio = profile.bio || ''
    userData.value.country = profile.country || ''
    userData.value.city = profile.city || ''

  }
  console.log('Syncing userData:', {
    user: authStore.user,
    profile: authStore.profile
  })
}

// Username validation exists (debounce)
let usernameTimeout = null
const usernameTaken = ref(false)
const checkingUsername = ref(false)

watch(
  () => [authStore.user, authStore.profile],
  () => {
    syncUserData()
  },
  { immediate: true }
)

watch(
  () => errorMessage.value,
  (newVal) => {
    if (newVal) {
      // Show toast or handle error
      useGlobalToastStore().show({message: newVal, type: 'error', life: 2000})
    }
  }
)

// ==========================
// TAB STATE (FIX)
// ==========================
const activeTab = ref('profile')

function handleTabChange(tab) {
  activeTab.value = tab
}

// ==========================
// PROFILE EDITING STATE (FIX)
// ==========================
const isEditingProfile = ref(false)

const editedProfile = ref({
  username: '',
  displayName: '',
  bio: '',
  country: '',
  city: ''
})

function startEditingProfile() {
  editedProfile.value = {
    username: userData.value.username,
    displayName: userData.value.displayName,
    bio: userData.value.bio,
    country: userData.value.country,
    city: userData.value.city
  }
  isEditingProfile.value = true
}

function cancelEditingProfile() {
  isEditingProfile.value = false
}

async function saveProfile() {
  if(usernameTaken.value) return useGlobalToastStore().show({message: 'Username is already taken', type: 'error', life: 2000})
  if(usernameError.value) return useGlobalToastStore().show({message: 'Username invalid', type: 'error', life: 2000})

  if (!editedProfile.value.username || editedProfile.value.username.trim() === '') {
    errorMessage.value = 'Username is required'
    return
  }

  // Username validation - only letters, numbers, underscores, and dots allowed
  const usernameRegex = /^[a-zA-Z0-9_.]+$/
  if (!usernameRegex.test(editedProfile.value.username)) {
    errorMessage.value = 'Username can only contain letters, numbers, _ and .'
    return
  }

  loading.value = true
  errorMessage.value = ''

  try {
    let result

    const payload = {
      username: editedProfile.value.username.trim(), // 🔥 IMPORTANT
      full_name: editedProfile.value.displayName,
      bio: editedProfile.value.bio,
      country: editedProfile.value.country,
      city: editedProfile.value.city
    }

    // 🔥 Create vs Update
    if (authStore.profile) {
      result = await authStore.updateProfile(payload)
    } else {
      result = await authStore.createProfile(payload)
    }

    if (result.error) {
      errorMessage.value = 'Failed to save profile'
      return
    }

    // ✅ Sync UI
    userData.value.displayName = editedProfile.value.displayName
    userData.value.bio = editedProfile.value.bio
    userData.value.country = editedProfile.value.country
    userData.value.city = editedProfile.value.city
    userData.value.username = payload.username

    isEditingProfile.value = false

    useGlobalToastStore().show({
      message: 'Profile saved',
      type: 'success',
      life: 3000
    })

  } catch (err) {
    console.error(err)
    errorMessage.value = 'Unexpected error while saving'
  } finally {
    loading.value = false
  }
}

watch(
  () => editedProfile.value.username,
  (newVal) => {
    clearTimeout(usernameTimeout)

    if (!newVal || newVal.trim() === '') return

    checkingUsername.value = true

    usernameTimeout = setTimeout(async () => {
      const exists = await authStore.checkUsernameExists(
        newVal.trim(),
        authStore.user?.id
      )

      usernameTaken.value = exists
      checkingUsername.value = false
    }, 400)
  }
)

// ==========================
// SETTINGS OPTIONS (FIX)
// ==========================
const currencies = ['USD', 'EUR', 'GBP', 'KHR']

const languages = [
  { value: 'en', label: 'English' },
  { value: 'km', label: 'Khmer' }
]

// ==========================
// PLACEHOLDER HANDLERS (FIX)
// ==========================
function changeEmail() {
  console.log('Change email')
}

function changePassword() {
  console.log('Change password')
}

const uploadAvatar = async (file) => {
  if (!authStore.user) return { error: 'No user' }

  const supabase = useSupabaseClient()
  const userId = authStore.user.id

  const fileExt = file.name.split('.').pop()
  const filePath = `${userId}/avatar.${fileExt}`

  try {
    // Upload (overwrite existing)
    const { error: uploadError } = await supabase.storage
      .from('avatars')
      .upload(filePath, file, {
        upsert: true
      })

    if (uploadError) {
      console.error(uploadError)
      return { error: uploadError }
    }

    // Get public URL
    const { data } = supabase.storage
      .from('avatars')
      .getPublicUrl(filePath)

    const publicUrl = data.publicUrl

    // Save to profile
    const { error: updateError } = await authStore.updateProfile({
      avatar_url: publicUrl
    })

    if (updateError) {
      return { error: updateError }
    }

    return { url: publicUrl, error: null }

  } catch (err) {
    console.error(err)
    return { error: err }
  }
}

async function handleAvatarUpload(event) {
  const file = event.target.files?.[0]
  if (!file) return

  const supabase = useSupabaseClient()
  const user = authStore.user
  if (!user) return

  try {
    // ==========================
    // 🧠 Step 1: Load image
    // ==========================
    const img = new Image()
    const reader = new FileReader()

    const imageLoaded = new Promise((resolve, reject) => {
      reader.onload = (e) => {
        img.src = e.target.result
      }
      img.onload = () => resolve()
      img.onerror = reject
    })

    reader.readAsDataURL(file)
    await imageLoaded

    // ==========================
    // 🧠 Step 2: Resize (max 512px)
    // ==========================
    const maxSize = 512
    let { width, height } = img

    if (width > height) {
      if (width > maxSize) {
        height *= maxSize / width
        width = maxSize
      }
    } else {
      if (height > maxSize) {
        width *= maxSize / height
        height = maxSize
      }
    }

    const canvas = document.createElement('canvas')
    canvas.width = width
    canvas.height = height

    const ctx = canvas.getContext('2d')
    ctx.drawImage(img, 0, 0, width, height)

    // ==========================
    // 🧠 Step 3: Convert to JPEG
    // ==========================
    const blob = await new Promise((resolve) =>
      canvas.toBlob(resolve, 'image/jpeg', 0.8) // quality: 0.8
    )

    // ==========================
    // 🧠 Step 4: Upload (overwrite)
    // ==========================
    const filePath = `${user.id}/avatar.jpg`

    const { error: uploadError } = await supabase.storage
      .from('avatars')
      .upload(filePath, blob, {
        upsert: true,
        contentType: 'image/jpeg'
      })

    if (uploadError) {
      console.error(uploadError)
      return
    }

    // ==========================
    // 🧠 Step 5: Get URL + bust cache
    // ==========================
    const { data } = supabase.storage
      .from('avatars')
      .getPublicUrl(filePath)

    const publicUrl = `${data.publicUrl}?t=${Date.now()}`

    // ==========================
    // 🧠 Step 6: Save to profile
    // ==========================
    await authStore.updateProfile({
      avatar_url: publicUrl
    })

    // ==========================
    // 🧠 Step 7: Update UI instantly
    // ==========================
    userData.value.avatar = publicUrl

  } catch (err) {
    console.error('Avatar upload failed:', err)
  }
}

// ==========================
// SIGN OUT (FIXED)
// ==========================
async function handleSignOut() {
  loading.value = true
  errorMessage.value = ''

  try {
    const { error } = await signOut()

    if (error) {
      errorMessage.value = 'Sign out failed'
      console.error('Sign out error:', error)
      return
    }

    // 🔥 Force clear state immediately
    authStore.$reset()

    // 🔥 Hard redirect (important)
    window.location.href = '/auth'

  } catch (err) {
    console.error(err)
    window.location.href = '/auth'
  } finally {
    loading.value = false
  }
}

// Country, state, city
const countries = Country.getAllCountries()

const selectedCountry = ref('')
const cities = ref([])

watch(() => editedProfile.value.country, (countryCode) => {
  console.log('Country changed:', countryCode)
  if (!countryCode) {
    cities.value = []
    return
  }

  // get states for country
  const states = State.getStatesOfCountry(countryCode)

  // flatten all cities
  let allCities = []

  states.forEach(state => {
    const stateCities = City.getCitiesOfState(countryCode, state.isoCode)
    allCities = [...allCities, ...stateCities]
  })

  cities.value = allCities
})

const locationDisplay = computed(() => {
  if (!userData.value.city && !userData.value.country) {
    return 'Not set'
  }

  const country = Country.getCountryByCode(userData.value.country)

  if (!userData.value.city) return country.name

  return `${userData.value.city}, ${country.name}`
})
</script>

<template>
  <div class="max-w-4xl mx-auto p-6">
    <!-- Identity Section -->
    <div class="card mb-6">
      <div class="flex items-start gap-6">
        <!-- Avatar -->
          <div class="relative">
            <div class="w-24 h-24 rounded-full bg-gray-200 flex items-center justify-center overflow-hidden">
              <AvatarImage
                classes="w-full h-full object-cover"
              />
            </div>
            <label class="absolute bottom-0 right-0 bg-indigo-600 text-white p-2 rounded-full cursor-pointer hover:bg-indigo-700 transition-colors">
              <Icon name="mdi:camera" class="w-4 h-4" />
              <input 
                type="file" 
                class="hidden" 
                accept="image/*"
                @change="handleAvatarUpload"
              />
            </label>
          </div>

        <!-- Basic Info -->
        <div class="w-full">
          <div class="mb-2">
            <h1 class="text-2xl font-bold text-gray-900">@{{ userData.username }}</h1>
            <p class="text-lg text-gray-700">{{ userData.displayName }}</p>
          </div>
          
          <div class="space-y-2">
            <p v-if="userData.bio" class="text-gray-600">{{ userData.bio }}</p>
            <p v-if="userData.location" class="text-gray-500 text-sm flex items-center gap-1">
              <Icon name="mdi:map-marker" class="w-4 h-4" />
              {{ userData.location }}
            </p>
          </div>
        </div>
      </div>
    </div>

    <!-- Tabs -->
     <TabsMenu :tabs="['profile', 'settings']" @tab-change="handleTabChange" />

    <!-- Tab Content -->
    <div class="space-y-6">
      <!-- Profile Tab -->
      <div v-if="activeTab === 'profile'" class="space-y-6">
        <div class="card">
          <div class="flex justify-between items-center mb-6">
            <h2 class="text-xl font-semibold text-gray-900">Profile Information</h2>
            <button
              v-if="!isEditingProfile"
              @click="startEditingProfile"
              class="btn-blue"
            >
              Edit Profile
            </button>
          </div>

          <!-- View Mode -->
          <div v-if="!isEditingProfile" class="space-y-4">
      
            <div>
              <label class="label-title-secondary">Username</label>
              <p class="text-gray-900">{{ userData.username || 'Not set' }}</p>
            </div>
            <div>
              <label class="label-title-secondary">Display Name</label>
              <p class="text-gray-900">{{ userData.displayName || 'Not set' }}</p>
            </div>
            <div>
              <label class="label-title-secondary">Bio</label>
              <p class="text-gray-900">{{ userData.bio || 'No bio set' }}</p>
            </div>
            <div>
              <label class="label-title-secondary">Location</label>
              <p class="text-gray-900">{{ locationDisplay }}</p>
            </div>
          </div>

          <!-- Edit Mode -->
          <div v-else class="space-y-4">
            <div>
              <label class="label-title-secondary">Username</label>
              <input 
                v-model="editedProfile.username"
                type="text"
                maxlength="20"
                class="select-dropdown"
                :class="{ 'border-red-500': usernameError }"
                @keydown.space.prevent
              />
              
              <div v-if="userData.username != editedProfile.username">
                <p v-if="usernameError" class="text-red-600 text-sm mt-1">
                  {{ usernameError }}
                </p>
                <p v-else-if="checkingUsername" class="text-sm text-gray-500 mt-1">
                  Checking username...
                </p>
  
                <p v-else-if="usernameTaken" class="text-sm text-red-500 mt-1">
                  Username is already taken
                </p>
  
                <p v-else-if="editedProfile.username" class="text-sm text-green-500 mt-1">
                  Username is available
                </p>
              </div>
            </div>
            <div>
              <label class="label-title-secondary">Display Name</label>
              <input 
                v-model="editedProfile.displayName"
                type="text"
                class="select-dropdown"
              />
            </div>
            <div>
              <label class="label-title-secondary">Bio</label>
              <textarea
                v-model="editedProfile.bio"
                rows="3"
                class="select-dropdown"
                placeholder="Tell us about yourself..."
              />
            </div>

            <div>
              <label class="label-title-secondary">Country</label>
              <select v-model="editedProfile.country" class="select-dropdown">
                <option v-for="c in countries" :key="c.isoCode" :value="c.isoCode">
                  {{ c.name }}
                </option>
              </select>
            </div>
            
            <div v-if="editedProfile.country">
              <label class="label-title-secondary">City</label>
              <select v-model="editedProfile.city" class="select-dropdown">
                <option v-for="city in cities" :key="city.name" :value="city.name">
                  {{ city.name }}
                </option>
              </select>
            </div>

            <div class="flex gap-3">
              <button
                @click="saveProfile"
                class="btn-blue"
              >
                Save Changes
              </button>
              <button
                @click="cancelEditingProfile"
                class="btn-gray"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      </div>

      <!-- Settings Tab -->
      <div v-if="activeTab === 'settings'" class="space-y-6">
        <!-- Account Settings -->
        <div class="card">
          <h3 class="card-heading mb-4">Account</h3>
          <div class="space-y-4">
            <div class="flex justify-between items-center">
              <div class="">
                <p class="label-title">Email</p>
                <p class="text-sm text-gray-500">{{ userData.email }}</p>
              </div>
              <button
                @click="changeEmail"
                class="btn-gray"
              >
                Change
              </button>
            </div>
            <div class="flex justify-between items-center">
              <div>
                <p class="label-title">Password</p>
                <p class="text-sm text-gray-500">Last changed 30 days ago</p>
              </div>
              <button
                @click="changePassword"
                class="btn-gray"
              >
                Change
              </button>
            </div>
          </div>
        </div>

        <!-- Experience Settings -->
        <div class="card">
          <h3 class="card-heading mb-4">Experience</h3>
          <div class="space-y-4">
            <div>
              <label class="label-title-secondary">Currency</label>
              <select
                v-model="userData.currency"
                class="select-dropdown"
              >
                <option v-for="currency in currencies" :key="currency" :value="currency">
                  {{ currency }}
                </option>
              </select>
            </div>
            <div>
              <label class="label-title-secondary">Language</label>
              <select
                v-model="userData.language"
                class="select-dropdown"
              >
                <option v-for="lang in languages" :key="lang.value" :value="lang.value">
                  {{ lang.label }}
                </option>
              </select>
            </div>
            <div>
              <label class="label-title-secondary">Time Format</label>
              <div class="flex gap-4">
                <label class="flex items-center">
                  <input
                    v-model="userData.timeFormat"
                    type="radio"
                    value="12h"
                    class="mr-2"
                  />
                  <span class="text-gray-700">12-hour</span>
                </label>
                <label class="flex items-center">
                  <input
                    v-model="userData.timeFormat"
                    type="radio"
                    value="24h"
                    class="mr-2"
                  />
                  <span class="text-gray-700">24-hour</span>
                </label>
              </div>
            </div>
          </div>
        </div>

        <!-- Privacy Settings -->
        <div class="card">
          <h3 class="card-heading mb-4">Privacy</h3>
          <div class="space-y-4">
            <div>
              <label class="label-title-secondary">Profile Visibility</label>
              <select
                v-model="userData.profileVisibility"
                class="select-dropdown"
              >
                <option value="public">Public</option>
                <option value="private">Private</option>
              </select>
            </div>
            <div>
              <label class="label-title-secondary">Collection Visibility</label>
              <select
                v-model="userData.collectionVisibility"
                class="select-dropdown"
              >
                <option value="public">Public</option>
                <option value="friends">Friends Only</option>
                <option value="private">Private</option>
              </select>
            </div>
            <div class="flex justify-between items-center">
              <div>
                <p class="label-title">Activity Visibility</p>
                <p class="text-sm text-gray-500">Show your recent activity to others</p>
              </div>
              <label class="relative inline-flex items-center cursor-pointer">
                <input
                  v-model="userData.activityVisibility"
                  type="checkbox"
                  class="sr-only peer"
                />
                <div class="selector-checkbox"></div>
              </label>
            </div>
          </div>
        </div>

        <!-- Notification Settings -->
        <div class="card">
          <h3 class="card-heading mb-4">Notifications</h3>
          <div class="space-y-4">
            <div class="flex justify-between items-center">
              <div>
                <p class="label-title">Email Notifications</p>
                <p class="text-sm text-gray-500">Receive updates via email</p>
              </div>
              <label class="relative inline-flex items-center cursor-pointer">
                <input
                  v-model="userData.emailNotifications"
                  type="checkbox"
                  class="sr-only peer"
                />
                <div class="selector-checkbox"></div>
              </label>
            </div>
            <div class="flex justify-between items-center">
              <div>
                <p class="label-title">In-App Notifications</p>
                <p class="text-sm text-gray-500">Show notifications in the app</p>
              </div>
              <label class="relative inline-flex items-center cursor-pointer">
                <input
                  v-model="userData.inAppNotifications"
                  type="checkbox"
                  class="sr-only peer"
                />
                <div class="selector-checkbox"></div>
              </label>
            </div>
            <div class="flex justify-between items-center">
              <div>
                <p class="label-title">Friend Activity</p>
                <p class="text-sm text-gray-500">Updates when friends play games</p>
              </div>
              <label class="relative inline-flex items-center cursor-pointer">
                <input
                  v-model="userData.friendActivity"
                  type="checkbox"
                  class="sr-only peer"
                />
                <div class="selector-checkbox"></div>
              </label>
            </div>
            <div class="flex justify-between items-center">
              <div>
                <p class="label-title">Wishlist Alerts</p>
                <p class="text-sm text-gray-500">Notify when wishlist games are on sale</p>
              </div>
              <label class="relative inline-flex items-center cursor-pointer">
                <input
                  v-model="userData.wishlistAlerts"
                  type="checkbox"
                  class="sr-only peer"
                />
                <div class="selector-checkbox"></div>
              </label>
            </div>
          </div>
        </div>

        <!-- Sign Out -->
        <div class="card">
          <div class="flex items-center justify-between">
            <div>
              <h3 class="card-heading">Sign Out</h3>
              <p class="text-sm text-gray-500 mt-1">Sign out of your account and return to the login page</p>
            </div>
            <button
              @click="handleSignOut"
              class="btn-red"
            >
              Sign Out
            </button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
