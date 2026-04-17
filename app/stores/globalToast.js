export const useGlobalToastStore = defineStore('globalToast', () => {
  const visible = ref(false)
  const message = ref('')
  const type = ref('success')
  const life = ref(1500)
  
  function show({message: msg, type: toastType = 'success', life: toastLife = 1500}) {
      message.value = msg
      type.value = toastType
      life.value = toastLife
      visible.value = true
      setTimeout(() => {
          visible.value = false
          message.value = ''
          type.value = 'success'
          life.value = 1500
    }, life.value)
  }
  
  return {
    visible,
    message,
    type,
    life,
    show
  }
})