<template>
  <div class="min-h-screen flex items-center justify-center bg-white dark:bg-gray-900 p-4">
    <div class="w-full max-w-md">
      <!-- Logo & Title -->
      <div class="text-center mb-8">
        <router-link to="/" class="inline-flex items-center gap-3 mb-6">
          <img 
            src="@/assets/images/Icon-Truong-Dai-hoc-Greenwich-Viet-Nam.webp" 
            alt="University of Greenwich" 
            class="h-12 w-auto object-contain"
          />
          <div class="text-left">
            <div class="text-base font-semibold text-gray-900 dark:text-white">University of Greenwich</div>
            <div class="text-xs text-gray-500 dark:text-gray-400">Graduation Portal 2026</div>
          </div>
        </router-link>
        <h1 class="text-3xl font-bold text-gray-900 dark:text-white mb-2">{{ $t('auth.welcome_back') }}</h1>
        <p class="text-gray-600 dark:text-gray-400">{{ $t('auth.sign_in') }}</p>
      </div>

      <!-- Login Card -->
      <div class="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg p-8">
        <!-- Error Message -->
        <Alert v-if="error" variant="error" class="mb-6">
          {{ error }}
        </Alert>

        <!-- Email Login Form -->
        <form @submit.prevent="handleEmailLogin" class="mb-6 space-y-4">
          <div>
            <label for="email" class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Email</label>
            <input 
              v-model="email" 
              type="email" 
              id="email" 
              required
              class="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white"
              placeholder="Enter your email"
            >
          </div>
          <div>
            <label for="password" class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Password</label>
            <input 
              v-model="password" 
              type="password" 
              id="password" 
              required
              class="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white"
              placeholder="Enter your password"
            >
          </div>
          
          <div class="flex items-center justify-end">
            <router-link to="/forgot-password" class="text-sm font-medium text-blue-600 hover:text-blue-500 dark:text-blue-400">Forgot password?</router-link>
          </div>

          <button 
            type="submit" 
            :disabled="emailLoading"
            class="w-full flex justify-center items-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50"
          >
            <Loading v-if="emailLoading" class="w-5 h-5 mr-2" />
            <span v-if="!emailLoading">{{ $t('auth.sign_in') }}</span>
            <span v-else>Signing in...</span>
          </button>
        </form>

        <div class="relative mb-6">
          <div class="absolute inset-0 flex items-center">
            <div class="w-full border-t border-gray-300 dark:border-gray-600"></div>
          </div>
          <div class="relative flex justify-center text-sm">
            <span class="px-2 bg-white dark:bg-gray-800 text-gray-500">Or continue with</span>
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
    await authStore.googleLogin(response.credential);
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

