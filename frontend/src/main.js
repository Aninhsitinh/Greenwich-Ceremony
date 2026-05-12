import { createApp } from 'vue'
import { createPinia } from 'pinia'
import App from './App.vue'
import router from './router'
import './assets/styles/main.css'
import Toast from "vue-toastification"
import "vue-toastification/dist/index.css"
import i18n from './i18n'
import { registerSW } from 'virtual:pwa-register'
import vue3GoogleLogin from 'vue3-google-login'

registerSW({ immediate: true })

const app = createApp(App)
const pinia = createPinia()

app.use(pinia)
app.use(router)
app.use(Toast)
app.use(i18n)
app.use(vue3GoogleLogin, {
    clientId: import.meta.env.VITE_GOOGLE_CLIENT_ID,
    useFedCM: false,
})

// Debugging Environment Variable in production
console.log('[Google Auth] Client ID starts with:', import.meta.env.VITE_GOOGLE_CLIENT_ID ? import.meta.env.VITE_GOOGLE_CLIENT_ID.substring(0, 5) + '...' : 'MISSING');

app.mount('#app')
