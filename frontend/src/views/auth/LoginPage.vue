<template>
  <div class="min-h-screen flex items-center justify-center bg-slate-50 dark:bg-[#060814] p-4 relative overflow-hidden transition-colors duration-500">
    <!-- Aura blobs (dark mode) -->
    <div class="absolute -top-[20%] -left-[20%] w-[60%] h-[60%] rounded-full bg-gradient-to-br from-[#003087]/20 to-indigo-600/10 blur-[100px] pointer-events-none animate-aura-1 hidden dark:block"></div>
    <div class="absolute -bottom-[20%] -right-[20%] w-[60%] h-[60%] rounded-full bg-gradient-to-tl from-[#C8102E]/10 to-[#0052CC]/15 blur-[100px] pointer-events-none animate-aura-2 hidden dark:block"></div>
    <div class="absolute top-[30%] right-[10%] w-[40%] h-[40%] rounded-full bg-gradient-to-tr from-purple-600/10 to-blue-500/10 blur-[80px] pointer-events-none animate-aura-3 hidden dark:block"></div>

    <!-- Soft aura blobs (light mode) -->
    <div class="absolute -top-[20%] -left-[20%] w-[60%] h-[60%] rounded-full bg-blue-100/40 blur-[100px] pointer-events-none animate-aura-1 dark:hidden"></div>
    <div class="absolute -bottom-[20%] -right-[20%] w-[60%] h-[60%] rounded-full bg-indigo-50/50 blur-[100px] pointer-events-none animate-aura-2 dark:hidden"></div>

    <div class="w-full max-w-md relative z-10">
      <!-- Logo & Title -->
      <div class="text-center mb-8">
        <router-link to="/" class="inline-flex items-center gap-3 mb-6 hover:scale-105 active:scale-95 transition-all">
          <img 
            src="@/assets/images/Logo Greenwich Light.webp" 
            alt="University of Greenwich" 
            class="h-12 w-auto object-contain dark:hidden"
          />
          <img 
            src="@/assets/images/logo Greenwich Dark.webp" 
            alt="University of Greenwich" 
            class="h-12 w-auto object-contain hidden dark:block"
          />
          <div class="text-left">
            <div class="text-base font-bold text-gray-900 dark:text-white leading-tight">University of Greenwich</div>
            <div class="text-xs text-gray-500 dark:text-gray-400">Graduation Portal 2026</div>
          </div>
        </router-link>
        <h1 class="text-3xl font-black text-gray-900 dark:text-white mb-2 tracking-tight">{{ $t('auth.welcome_back') }}</h1>
        <p class="text-sm text-gray-500 dark:text-gray-400">{{ $t('auth.sign_in') }}</p>
      </div>
 
      <!-- Login Card -->
      <div class="bg-white/85 dark:bg-gray-900/60 backdrop-blur-2xl border border-gray-200/50 dark:border-white/10 rounded-3xl p-8 shadow-2xl">
        <!-- Error Message -->
        <Alert v-if="error" variant="error" class="mb-6">
          {{ error }}
        </Alert>
 
        <!-- Campus Selector -->
        <div class="mb-6">
          <label for="campus" class="block text-xs font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400 mb-2">Select Campus</label>
          <select 
            v-model="selectedCampus" 
            id="campus"
            class="w-full px-4 py-2.5 bg-white/50 dark:bg-gray-800/50 border border-gray-200 dark:border-gray-700 rounded-xl shadow-sm focus:ring-2 focus:ring-[#003087]/30 focus:border-[#003087] dark:focus:border-blue-500 dark:text-white outline-none transition-all cursor-pointer"
          >
            <option value="HCM">Hồ Chí Minh (HCM)</option>
            <option value="HN">Hà Nội (HN)</option>
            <option value="DN">Đà Nẵng (DN)</option>
            <option value="CT">Cần Thơ (CT)</option>
          </select>
        </div>

        <!-- Email Login Form -->
        <form @submit.prevent="handleEmailLogin" class="mb-6 space-y-5">
          <div>
            <label for="email" class="block text-xs font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400 mb-2">Email</label>
            <input 
              v-model="email" 
              type="email" 
              id="email" 
              required
              class="w-full px-4 py-2.5 bg-white/50 dark:bg-gray-800/50 border border-gray-200 dark:border-gray-700 rounded-xl shadow-sm focus:ring-2 focus:ring-[#003087]/30 focus:border-[#003087] dark:focus:border-blue-500 dark:text-white outline-none transition-all"
              placeholder="Enter your email"
            >
          </div>
          <div>
            <label for="password" class="block text-xs font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400 mb-2">Password</label>
            <input 
              v-model="password" 
              type="password" 
              id="password" 
              required
              autocomplete="current-password"
              class="w-full px-4 py-2.5 bg-white/50 dark:bg-gray-800/50 border border-gray-200 dark:border-gray-700 rounded-xl shadow-sm focus:ring-2 focus:ring-[#003087]/30 focus:border-[#003087] dark:focus:border-blue-500 dark:text-white outline-none transition-all"
              placeholder="Enter your password"
            >
          </div>
          
          <div class="flex items-center justify-end">
            <router-link to="/forgot-password" class="text-sm font-semibold text-[#003087] hover:text-[#0052CC] dark:text-blue-400 dark:hover:text-blue-300">Forgot password?</router-link>
          </div>
 
          <button 
            type="submit" 
            :disabled="emailLoading"
            class="w-full flex justify-center items-center py-3 px-4 border border-transparent rounded-xl shadow-md text-sm font-bold text-white bg-gradient-to-r from-[#003087] to-[#0052CC] hover:shadow-lg hover:shadow-indigo-500/20 hover:-translate-y-0.5 active:scale-95 transition-all duration-200 disabled:opacity-50 disabled:pointer-events-none sparkle-sweep"
          >
            <Loading v-if="emailLoading" class="w-5 h-5 mr-2" />
            <span v-if="!emailLoading">{{ $t('auth.sign_in') }}</span>
            <span v-else>Signing in...</span>
          </button>
        </form>
 
        <div class="relative mb-6">
          <div class="absolute inset-0 flex items-center">
            <div class="w-full border-t border-gray-200 dark:border-gray-700"></div>
          </div>
          <div class="relative flex justify-center text-xs uppercase tracking-wider font-bold">
            <span class="px-3 bg-white/90 dark:bg-gray-900/90 rounded-full text-gray-400">Or continue with</span>
          </div>
        </div>
 
        <!-- Google Sign-In Button (Primary) -->
        <div>
          <GoogleLogin
            :callback="handleGoogleLogin"
            :error="handleGoogleError"
            prompt
            :use-fedcm="false"
            class="google-login-wrapper"
          />
          <div v-if="googleLoading" class="flex items-center justify-center gap-2 mt-3 text-sm text-gray-500">
            <Loading class="w-4 h-4" />
            <span>Authenticating with Google...</span>
          </div>
        </div>
      </div>

      <!-- Footer -->
      <p class="mt-6 text-center text-sm text-gray-500 dark:text-gray-400">
        &copy; 2026 University of Greenwich. All rights reserved.
      </p>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue';
import { useRouter } from 'vue-router';
import { useAuthStore } from '@/stores/auth';
import Alert from '@/components/common/Alert.vue';
import Loading from '@/components/common/Loading.vue';
import { GoogleLogin } from 'vue3-google-login';

const router = useRouter();
const authStore = useAuthStore();

const email = ref('');
const password = ref('');
const emailLoading = ref(false);
const googleLoading = ref(false);
const error = ref('');
const selectedCampus = ref('HCM');

// Role redirect map
const redirectMap = {
  admin: '/admin',
  staff: '/staff',
  mc: '/mc/dashboard',
  student: '/student',
};

// Route appropriately based on backend-provided role
const validateAndRedirect = (role) => {
  router.push(redirectMap[role] || '/student');
  return true;
};

// Email Login Support
const handleEmailLogin = async () => {
  error.value = '';
  emailLoading.value = true;
  
  try {
    await authStore.login({
      email: email.value,
      password: password.value,
      campus: selectedCampus.value
    });
    const role = authStore.userRole;
    validateAndRedirect(role);
  } catch (err) {
    console.error('Email login error:', err);
    error.value = err.response?.data?.message || 'Login failed. Please check your email and password.';
  } finally {
    emailLoading.value = false;
  }
};

// Google Login callback
const handleGoogleLogin = async (response) => {
  error.value = '';
  googleLoading.value = true;

  try {
    await authStore.googleLogin({
      idToken: response.credential,
      campus: selectedCampus.value
    });
    const role = authStore.userRole;
    validateAndRedirect(role);
  } catch (err) {
    console.error('Google login error:', err);
    error.value = err.response?.data?.message || 'Google sign-in failed. Your email may not be registered in the system.';
  } finally {
    googleLoading.value = false;
  }
};

const handleGoogleError = () => {
  error.value = 'Google sign-in was cancelled or failed. Please try again.';
};
</script>

<style scoped>
.google-login-wrapper {
  display: flex;
  justify-content: center;
}
</style>

