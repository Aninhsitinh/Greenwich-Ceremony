<template>
  <div v-if="show" class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm animate-fade-in">
    <div class="bg-white dark:bg-gray-800 rounded-2xl p-6 w-full max-w-md shadow-2xl border border-gray-200 dark:border-gray-700">
      <div class="flex items-center justify-between mb-6">
        <h3 class="text-xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
          <span class="material-symbols-outlined">lock_reset</span>
          Change Password
        </h3>
        <button @click="$emit('close')" class="text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-white">
          <span class="material-symbols-outlined">close</span>
        </button>
      </div>

      <!-- Error/Success Messages -->
      <div v-if="error" class="mb-4 p-3 bg-red-50 text-red-600 rounded-lg text-sm font-medium flex items-center gap-2">
        <span class="material-symbols-outlined text-lg">error</span>
        {{ error }}
      </div>
      <div v-if="success" class="mb-4 p-3 bg-green-50 text-green-600 rounded-lg text-sm font-medium flex items-center gap-2">
        <span class="material-symbols-outlined text-lg">check_circle</span>
        {{ success }}
      </div>

      <!-- Step 1: Request OTP -->
      <div v-if="step === 1" class="text-center space-y-4">
        <div class="w-16 h-16 bg-gray-100 dark:bg-gray-700 rounded-full flex items-center justify-center mx-auto">
          <span class="material-symbols-outlined text-3xl text-gray-600 dark:text-gray-400">mail</span>
        </div>
        <p class="text-gray-600 dark:text-gray-300 text-sm">
          We will send a verification code to:<br>
          <span class="font-bold text-gray-900 dark:text-white">{{ email }}</span>
        </p>
        <button 
          @click="$emit('request-otp')" 
          :disabled="loading"
          class="w-full px-4 py-2.5 bg-gray-900 dark:bg-white text-white dark:text-gray-900 rounded-lg font-bold hover:opacity-90 flex items-center justify-center gap-2"
        >
          <span v-if="loading" class="w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin"></span>
          <span v-else>Send Code</span>
        </button>
      </div>

      <!-- Step 2: Verify OTP -->
      <form v-else-if="step === 2" @submit.prevent="$emit('verify-otp')" class="space-y-4">
        <div class="text-center">
          <p class="text-sm text-gray-500 dark:text-gray-400">Enter code sent to {{ email }}</p>
        </div>
        <input
          v-model="otpModel"
          type="text"
          required
          maxlength="6"
          class="w-full px-4 py-3 bg-gray-50 dark:bg-gray-900 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-gray-900 dark:focus:ring-white outline-none font-mono text-xl text-center tracking-widest"
          placeholder="000000"
          @input="otpModel = otpModel.replace(/[^0-9]/g, '')"
        />
        <div class="flex gap-3">
          <button 
            type="button" 
            @click="$emit('update:step', 1)"
            class="flex-1 px-4 py-2.5 border border-gray-300 dark:border-gray-600 rounded-lg font-bold text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700"
          >
            Back
          </button>
          <button 
            type="submit" 
            :disabled="loading || otpModel.length !== 6"
            class="flex-1 px-4 py-2.5 bg-gray-900 dark:bg-white text-white dark:text-gray-900 rounded-lg font-bold hover:opacity-90 flex items-center justify-center gap-2"
          >
            <span v-if="loading" class="w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin"></span>
            <span v-else>Verify</span>
          </button>
        </div>
      </form>

      <!-- Step 3: New Password -->
      <form v-else-if="step === 3" @submit.prevent="$emit('reset-password')" class="space-y-4">
        <div>
          <label class="block text-sm font-bold text-gray-700 dark:text-gray-300 mb-1">New Password</label>
          <input 
            v-model="formModel.newPassword"
            type="password" 
            required
            minlength="6"
            class="w-full px-4 py-2.5 bg-gray-50 dark:bg-gray-900 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-gray-900 dark:focus:ring-white outline-none"
          />
        </div>
        <div>
          <label class="block text-sm font-bold text-gray-700 dark:text-gray-300 mb-1">Confirm Password</label>
          <input 
            v-model="formModel.confirmPassword"
            type="password" 
            required
            class="w-full px-4 py-2.5 bg-gray-50 dark:bg-gray-900 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-gray-900 dark:focus:ring-white outline-none"
          />
        </div>
        <div class="pt-2">
          <button 
            type="submit" 
            :disabled="loading"
            class="w-full px-4 py-2.5 bg-gray-900 dark:bg-white text-white dark:text-gray-900 rounded-lg font-bold hover:opacity-90 flex items-center justify-center gap-2"
          >
            <span v-if="loading" class="w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin"></span>
            <span v-else>Update Password</span>
          </button>
        </div>
      </form>
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue';

const props = defineProps({
  show: Boolean,
  email: String,
  step: Number,
  otp: String,
  form: Object,
  loading: Boolean,
  error: String,
  success: String
});

const emit = defineEmits(['close', 'request-otp', 'verify-otp', 'reset-password', 'update:step', 'update:otp', 'update:form']);

const otpModel = computed({
  get: () => props.otp,
  set: (val) => emit('update:otp', val)
});

const formModel = computed({
  get: () => props.form,
  set: (val) => emit('update:form', val)
});
</script>
