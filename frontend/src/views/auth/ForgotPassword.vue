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
      <!-- Logo/Header -->
      <div class="text-center mb-8">
        <router-link to="/" class="inline-flex items-center gap-2 mb-4 hover:scale-105 active:scale-95 transition-all">
          <img src="@/assets/images/Logo Greenwich Light.webp" alt="University of Greenwich" class="h-14 w-auto object-contain dark:hidden" />
          <img src="@/assets/images/logo Greenwich Dark.webp" alt="University of Greenwich" class="h-14 w-auto object-contain hidden dark:block" />
        </router-link>
        <h1 class="text-3xl font-black text-gray-900 dark:text-white mb-2 tracking-tight">Reset Password</h1>
        <p class="text-sm text-gray-500 dark:text-gray-400">Follow the steps to recover your account</p>
      </div>

      <div class="bg-white/85 dark:bg-gray-900/60 backdrop-blur-2xl rounded-3xl p-8 shadow-2xl border border-gray-200/50 dark:border-white/10">
        
        <!-- Progress Steps -->
        <div class="flex items-center justify-between mb-8 relative">
          <div class="absolute top-1/2 left-0 w-full h-0.5 bg-gray-100 dark:bg-gray-700 -z-10"></div>
          
          <div class="relative z-10 flex flex-col items-center gap-2">
            <div 
              class="w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold transition-colors duration-300"
              :class="step >= 1 ? 'bg-gray-900 text-white dark:bg-white dark:text-gray-900' : 'bg-gray-100 text-gray-400 dark:bg-gray-700 dark:text-gray-500'"
            >1</div>
            <span class="text-[10px] font-bold uppercase tracking-wider text-gray-500">Email</span>
          </div>

          <div class="relative z-10 flex flex-col items-center gap-2">
            <div 
              class="w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold transition-colors duration-300"
              :class="step >= 2 ? 'bg-gray-900 text-white dark:bg-white dark:text-gray-900' : 'bg-gray-100 text-gray-400 dark:bg-gray-700 dark:text-gray-500'"
            >2</div>
            <span class="text-[10px] font-bold uppercase tracking-wider text-gray-500">OTP</span>
          </div>

          <div class="relative z-10 flex flex-col items-center gap-2">
            <div 
              class="w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold transition-colors duration-300"
              :class="step >= 3 ? 'bg-gray-900 text-white dark:bg-white dark:text-gray-900' : 'bg-gray-100 text-gray-400 dark:bg-gray-700 dark:text-gray-500'"
            >3</div>
            <span class="text-[10px] font-bold uppercase tracking-wider text-gray-500">Reset</span>
          </div>
        </div>

        <!-- Success Message -->
        <div v-if="successMessage" class="mb-6 p-4 bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-xl flex items-center gap-3 animate-fade-in">
          <span class="material-symbols-outlined text-green-600">check_circle</span>
          <p class="text-sm font-medium text-green-700 dark:text-green-300">{{ successMessage }}</p>
        </div>

        <!-- Error Message -->
        <div v-if="errorMessage" class="mb-6 p-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-xl flex items-center gap-3 animate-fade-in">
          <span class="material-symbols-outlined text-red-600">error</span>
          <p class="text-sm font-medium text-red-700 dark:text-red-300">{{ errorMessage }}</p>
        </div>

        <!-- Step 1: Email Form -->
        <form v-if="step === 1" @submit.prevent="handleRequestOTP" class="space-y-5 animate-slide-up">
          <div>
            <label class="block text-xs font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400 mb-2">Email Address</label>
            <input
              v-model="email"
              type="email"
              required
              class="w-full px-4 py-3 bg-white/50 dark:bg-gray-800/50 border border-gray-200 dark:border-gray-700 rounded-xl focus:ring-2 focus:ring-[#003087]/30 focus:border-[#003087] dark:focus:border-blue-500 outline-none transition-all font-medium text-gray-900 dark:text-white"
              placeholder="student@greenwich.edu.vn"
            />
          </div>
          <button
            type="submit"
            :disabled="loading"
            class="w-full py-3 text-sm font-bold text-white bg-gradient-to-r from-[#003087] to-[#0052CC] rounded-xl shadow-md hover:shadow-lg hover:shadow-indigo-500/20 hover:-translate-y-0.5 active:scale-95 transition-all duration-200 disabled:opacity-50 disabled:pointer-events-none flex items-center justify-center gap-2 sparkle-sweep"
          >
            <span v-if="!loading">Send OTP Code</span>
            <div v-else class="w-5 h-5 border-2 border-current border-t-transparent rounded-full animate-spin"></div>
          </button>
        </form>

        <!-- Step 2: OTP Form -->
        <form v-else-if="step === 2" @submit.prevent="handleVerifyOTP" class="space-y-5 animate-slide-up">
          <div class="text-center">
            <p class="text-sm text-gray-600 dark:text-gray-400">Enter the 6-digit code sent to</p>
            <p class="font-bold text-[#003087] dark:text-blue-400 mt-1">{{ email }}</p>
          </div>

          <div>
            <label class="block text-xs font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400 mb-2">OTP Code</label>
            <input
              v-model="otp"
              type="text"
              required
              maxlength="6"
              class="w-full px-4 py-3 bg-white/50 dark:bg-gray-800/50 border border-gray-200 dark:border-gray-700 rounded-xl focus:ring-2 focus:ring-[#003087]/30 focus:border-[#003087] dark:focus:border-blue-500 outline-none transition-all font-mono text-2xl text-center tracking-[0.5em] text-gray-900 dark:text-white"
              placeholder="000000"
              @input="otp = otp.replace(/[^0-9]/g, '')"
            />
          </div>

          <div class="flex items-center justify-between text-sm">
            <span class="text-gray-500">Didn't receive it?</span>
            <button type="button" @click="handleRequestOTP" class="font-bold text-[#003087] hover:text-[#0052CC] dark:text-blue-400 dark:hover:text-blue-300 hover:underline">Resend Code</button>
          </div>

          <button
            type="submit"
            :disabled="loading || otp.length !== 6"
            class="w-full py-3 text-sm font-bold text-white bg-gradient-to-r from-[#003087] to-[#0052CC] rounded-xl shadow-md hover:shadow-lg hover:shadow-indigo-500/20 hover:-translate-y-0.5 active:scale-95 transition-all duration-200 disabled:opacity-50 disabled:pointer-events-none flex items-center justify-center gap-2 sparkle-sweep"
          >
            <span v-if="!loading">Verify & Proceed</span>
            <div v-else class="w-5 h-5 border-2 border-current border-t-transparent rounded-full animate-spin"></div>
          </button>
        </form>

        <!-- Step 3: New Password Form -->
        <form v-else-if="step === 3" @submit.prevent="handleResetPassword" class="space-y-5 animate-slide-up">
          <div>
            <label class="block text-xs font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400 mb-2">New Password</label>
            <div class="relative">
              <input
                v-model="newPassword"
                :type="showPassword ? 'text' : 'password'"
                required
                minlength="6"
                class="w-full px-4 py-3 bg-white/50 dark:bg-gray-800/50 border border-gray-200 dark:border-gray-700 rounded-xl focus:ring-2 focus:ring-[#003087]/30 focus:border-[#003087] dark:focus:border-blue-500 outline-none transition-all font-medium text-gray-900 dark:text-white"
                placeholder="Min 6 characters"
              />
              <button 
                type="button"
                @click="showPassword = !showPassword"
                class="absolute inset-y-0 right-0 px-4 flex items-center text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
              >
                <span class="material-symbols-outlined">{{ showPassword ? 'visibility_off' : 'visibility' }}</span>
              </button>
            </div>
          </div>

          <div>
            <label class="block text-xs font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400 mb-2">Confirm Password</label>
            <input
              v-model="confirmPassword"
              :type="showPassword ? 'text' : 'password'"
              required
              class="w-full px-4 py-3 bg-white/50 dark:bg-gray-800/50 border border-gray-200 dark:border-gray-700 rounded-xl focus:ring-2 focus:ring-[#003087]/30 focus:border-[#003087] dark:focus:border-blue-500 outline-none transition-all font-medium text-gray-900 dark:text-white"
              placeholder="Re-enter new password"
            />
          </div>

          <button
            type="submit"
            :disabled="loading"
            class="w-full py-3 text-sm font-bold text-white bg-gradient-to-r from-[#003087] to-[#0052CC] rounded-xl shadow-md hover:shadow-lg hover:shadow-indigo-500/20 hover:-translate-y-0.5 active:scale-95 transition-all duration-200 disabled:opacity-50 disabled:pointer-events-none flex items-center justify-center gap-2 sparkle-sweep"
          >
            <span v-if="!loading">Reset Password</span>
            <div v-else class="w-5 h-5 border-2 border-current border-t-transparent rounded-full animate-spin"></div>
          </button>
        </form>

      </div>

      <!-- Footer Action -->
      <div class="text-center mt-8">
        <router-link to="/login" class="inline-flex items-center gap-2 text-sm font-bold text-gray-500 hover:text-gray-900 dark:hover:text-white hover:-translate-x-1 active:scale-95 transition-all duration-200">
          <span class="material-symbols-outlined text-lg">arrow_back</span>
          Back to Login
        </router-link>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue';
import { useRouter } from 'vue-router';
import { authService } from '@/services/authService';

const router = useRouter();

const step = ref(1); // 1: Request OTP, 2: Verify OTP, 3: Reset Password
const email = ref('');
const otp = ref('');
const resetToken = ref('');
const newPassword = ref('');
const confirmPassword = ref('');
const showPassword = ref(false);
const loading = ref(false);
const errorMessage = ref('');
const successMessage = ref('');

const handleRequestOTP = async () => {
  loading.value = true;
  errorMessage.value = '';
  successMessage.value = '';

  try {
    await authService.forgotPassword(email.value);
    successMessage.value = 'OTP code sent to your email!';
    setTimeout(() => {
      step.value = 2;
      successMessage.value = ''; // Clear for next step
    }, 1000);
  } catch (error) {
    errorMessage.value = error.response?.data?.message || 'Failed to send OTP. Please check your email.';
  } finally {
    loading.value = false;
  }
};

const handleVerifyOTP = async () => {
  loading.value = true;
  errorMessage.value = '';

  try {
    const response = await authService.verifyOTP(email.value, otp.value);
    if (response.data && response.data.resetToken) {
        resetToken.value = response.data.resetToken;
        step.value = 3;
        successMessage.value = '';
    } else {
        throw new Error('Invalid response from server');
    }
  } catch (error) {
    errorMessage.value = error.response?.data?.message || 'Invalid OTP code. Please try again.';
  } finally {
    loading.value = false;
  }
};

const handleResetPassword = async () => {
  if (newPassword.value !== confirmPassword.value) {
    errorMessage.value = 'Passwords do not match';
    return;
  }

  if (newPassword.value.length < 6) {
    errorMessage.value = 'Password must be at least 6 characters';
    return;
  }

  loading.value = true;
  errorMessage.value = '';

  try {
    // Use resetToken.value instead of otp.value
    await authService.resetPassword(email.value, resetToken.value, newPassword.value);
    successMessage.value = 'Password reset successfully!';
    setTimeout(() => {
        router.push('/login');
    }, 1500);
  } catch (error) {
    errorMessage.value = error.response?.data?.message || 'Failed to reset password. Please try again.';
  } finally {
    loading.value = false;
  }
};
</script>

<style scoped>
.animate-fade-in {
  animation: fadeIn 0.3s ease-out forwards;
}

.animate-slide-up {
  animation: slideUp 0.4s ease-out forwards;
}

@keyframes fadeIn {
  from { opacity: 0; }
  to { opacity: 1; }
}

@keyframes slideUp {
  from { opacity: 0; transform: translateY(10px); }
  to { opacity: 1; transform: translateY(0); }
}
</style>
