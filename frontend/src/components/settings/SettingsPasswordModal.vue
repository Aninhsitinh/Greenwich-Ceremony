<template>
  <div v-if="showPasswordModal" class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm animate-fade-in">
    <div class="bg-white dark:bg-gray-800 rounded-2xl p-6 w-full max-w-md shadow-2xl border border-gray-200 dark:border-gray-700">
      <div class="flex items-center justify-between mb-6">
        <h3 class="text-xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
          <span class="material-symbols-outlined">lock_reset</span>
          {{ $t('staff.settings_view.change_password', 'Change Password') }}
        </h3>
        <button @click="$emit('close')" class="text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-white">
          <span class="material-symbols-outlined">close</span>
        </button>
      </div>

      <!-- Error/Success Messages -->
      <div v-if="passwordError" class="mb-4 p-3 bg-red-50 text-red-600 rounded-lg text-sm font-medium flex items-center gap-2">
        <span class="material-symbols-outlined text-lg">error</span>
        {{ passwordError }}
      </div>
      <div v-if="passwordSuccess" class="mb-4 p-3 bg-green-50 text-green-600 rounded-lg text-sm font-medium flex items-center gap-2">
        <span class="material-symbols-outlined text-lg">check_circle</span>
        {{ passwordSuccess }}
      </div>

      <!-- Step 1: Request OTP -->
      <div v-if="passwordStep === 1" class="text-center space-y-4">
        <div class="w-16 h-16 bg-gray-100 dark:bg-gray-700 rounded-full flex items-center justify-center mx-auto">
          <span class="material-symbols-outlined text-3xl text-gray-600 dark:text-gray-400">mail</span>
        </div>
        <p class="text-gray-600 dark:text-gray-300 text-sm">
          {{ $t('staff.settings_view.we_will_send_verification', 'We will send a verification code to:') }}<br>
          <span class="font-bold text-gray-900 dark:text-white">{{ profile?.email }}</span>
        </p>
        <button 
          @click="$emit('request-otp')" 
          :disabled="changingPassword"
          class="w-full px-4 py-2.5 bg-gray-900 dark:bg-white text-white dark:text-gray-900 rounded-lg font-bold hover:opacity-90 flex items-center justify-center gap-2"
        >
          <span v-if="changingPassword" class="w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin"></span>
          <span v-else>{{ $t('staff.settings_view.send_code', 'Send Code') }}</span>
        </button>
      </div>

      <!-- Step 2: Verify OTP -->
      <form v-else-if="passwordStep === 2" @submit.prevent="$emit('verify-otp')" class="space-y-4">
        <div class="text-center">
          <p class="text-sm text-gray-500 dark:text-gray-400">{{ $t('staff.settings_view.enter_code_sent_to', 'Enter code sent to') }} {{ profile?.email }}</p>
        </div>
        <input
          :value="passwordOtp"
          @input="$emit('update:passwordOtp', $event.target.value.replace(/[^0-9]/g, ''))"
          type="text"
          required
          maxlength="6"
          class="w-full px-4 py-3 bg-gray-50 dark:bg-gray-900 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-gray-900 dark:focus:ring-white outline-none font-mono text-xl text-center tracking-widest text-gray-900 dark:text-white"
          placeholder="000000"
        />
        <div class="flex gap-3">
          <button 
            type="button" 
            @click="$emit('back-step')"
            class="flex-1 px-4 py-2.5 border border-gray-300 dark:border-gray-600 rounded-lg font-bold text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700"
          >
            {{ $t('common.back', 'Back') }}
          </button>
          <button 
            type="submit" 
            :disabled="changingPassword || passwordOtp.length !== 6"
            class="flex-1 px-4 py-2.5 bg-gray-900 dark:bg-white text-white dark:text-gray-900 rounded-lg font-bold hover:opacity-90 flex items-center justify-center gap-2"
          >
            <span v-if="changingPassword" class="w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin"></span>
            <span v-else>{{ $t('common.verify', 'Verify') }}</span>
          </button>
        </div>
      </form>

      <!-- Step 3: New Password -->
      <form v-else-if="passwordStep === 3" @submit.prevent="$emit('reset-password')" class="space-y-4">
        <div>
          <label class="block text-sm font-bold text-gray-700 dark:text-gray-300 mb-1">{{ $t('staff.settings_view.new_password', 'New Password') }}</label>
          <input 
            :value="passwordForm.newPassword"
            @input="passwordForm.newPassword = $event.target.value"
            type="password" 
            required
            minlength="6"
            class="w-full px-4 py-2.5 bg-gray-50 dark:bg-gray-900 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-gray-900 dark:focus:ring-white outline-none text-gray-900 dark:text-white"
          />
        </div>
        <div>
          <label class="block text-sm font-bold text-gray-700 dark:text-gray-300 mb-1">{{ $t('staff.settings_view.confirm_password', 'Confirm Password') }}</label>
          <input 
            :value="passwordForm.confirmPassword"
            @input="passwordForm.confirmPassword = $event.target.value"
            type="password" 
            required
            class="w-full px-4 py-2.5 bg-gray-50 dark:bg-gray-900 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-gray-900 dark:focus:ring-white outline-none text-gray-900 dark:text-white"
          />
        </div>
        <div class="pt-2">
          <button 
            type="submit" 
            :disabled="changingPassword"
            class="w-full px-4 py-2.5 bg-gray-900 dark:bg-white text-white dark:text-gray-900 rounded-lg font-bold hover:opacity-90 flex items-center justify-center gap-2"
          >
            <div v-if="changingPassword" class="w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin"></div>
            <span v-else>{{ $t('staff.settings_view.update_password', 'Update Password') }}</span>
          </button>
        </div>
      </form>
    </div>
  </div>
</template>

<script setup>
defineProps({
  showPasswordModal: {
    type: Boolean,
    required: true
  },
  passwordStep: {
    type: Number,
    required: true
  },
  passwordOtp: {
    type: String,
    required: true
  },
  passwordForm: {
    type: Object,
    required: true
  },
  changingPassword: {
    type: Boolean,
    required: true
  },
  passwordError: {
    type: String,
    required: true
  },
  passwordSuccess: {
    type: String,
    required: true
  },
  profile: {
    type: Object,
    default: null
  }
});

defineEmits(['close', 'request-otp', 'verify-otp', 'reset-password', 'back-step', 'update:passwordOtp']);
</script>
