<template>
  <div class="min-h-screen flex items-center justify-center bg-white dark:bg-gray-900 p-4">
    <div class="w-full max-w-md">
      <!-- Logo & Title -->
      <div class="text-center mb-8">
        <router-link to="/" class="inline-flex items-center gap-3 mb-6">
          <img 
            src="@/assets/images/university-of-greenwich.jpg" 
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

        <!-- Google Sign-In Button (Primary) -->
        <div>
          <GoogleLogin
            :callback="handleGoogleLogin"
            :error="handleGoogleError"
            prompt
            auto-login
            class="google-login-wrapper"
          />
          <div v-if="googleLoading" class="flex items-center justify-center gap-2 mt-3 text-sm text-gray-500">
            <Loading class="w-4 h-4" />
            <span>Đang xác thực với Google...</span>
          </div>
        </div>
      </div>

      <!-- Footer -->
      <p class="mt-6 text-center text-sm text-gray-500 dark:text-gray-400">
        © 2026 University of Greenwich. All rights reserved.
      </p>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue';
import { useRouter } from 'vue-router';
import { useAuthStore } from '@/stores/auth';
import Alert from '@/components/Alert.vue';
import Loading from '@/components/Loading.vue';
import { GoogleLogin } from 'vue3-google-login';

const router = useRouter();
const authStore = useAuthStore();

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
