<template>
  <div class="w-full max-w-4xl mx-auto space-y-6">
    
    <!-- Profile Header / Hero -->
    <div class="bg-white dark:bg-gray-800 rounded-2xl p-8 shadow-lg border border-gray-200 dark:border-gray-700">
      <div class="flex flex-col md:flex-row items-center gap-8">
        
        <!-- Avatar Section -->
        <div class="relative group">
          <div class="w-32 h-32 rounded-full p-1 bg-gradient-to-tr from-purple-500 to-pink-600">
            <div 
              class="w-full h-full rounded-full bg-cover bg-center border-4 border-white dark:border-gray-800"
              :style="avatarStyle"
            ></div>
          </div>
          
          <!-- Upload Button -->
          <button 
            @click="$refs.fileInput.click()"
            class="absolute bottom-0 right-0 p-2 bg-gray-900 text-white rounded-full shadow-lg hover:bg-gray-700 transition-colors"
            :class="{ 'opacity-50 cursor-wait': uploadingPhoto }"
            :disabled="uploadingPhoto"
          >
            <span class="material-symbols-outlined text-lg">photo_camera</span>
          </button>
          <input 
            ref="fileInput" 
            type="file" 
            accept="image/*" 
            @change="handlePhotoUpload" 
            class="hidden"
          />
        </div>

        <div class="text-center md:text-left flex-1">
          <h1 class="text-3xl font-black text-gray-900 dark:text-white mb-2">{{ profile?.fullName || $t('common.loading', 'Loading...') }}</h1>
          <p class="text-gray-500 dark:text-gray-400 mb-4">{{ profile?.email }}</p>
          <div class="flex flex-wrap justify-center md:justify-start gap-2">
            <span class="px-3 py-1 bg-purple-100 dark:bg-purple-900/30 text-purple-700 dark:text-purple-300 rounded-full text-xs font-bold uppercase tracking-wider">
              {{ profile?.role || 'MC' }}
            </span>
             <span class="px-3 py-1 bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-300 rounded-full text-xs font-bold uppercase tracking-wider">
                {{ $t('common.active', 'Active') }}
              </span>
          </div>
        </div>

        <div class="flex flex-col gap-3 w-full md:w-auto">
          <button
            v-if="!isEditing"
            @click="startEdit"
            class="px-6 py-2.5 bg-gray-900 dark:bg-white text-white dark:text-gray-900 rounded-xl font-bold hover:opacity-90 transition-all flex items-center justify-center gap-2"
          >
            <span class="material-symbols-outlined text-lg">edit</span>
            {{ $t('mc.edit_profile', 'Edit Profile') }}
          </button>
          <button
            @click="openPasswordModal"
            class="px-6 py-2.5 border-2 border-gray-200 dark:border-gray-700 text-gray-700 dark:text-gray-300 rounded-xl font-bold hover:bg-gray-50 dark:hover:bg-gray-700 transition-all flex items-center justify-center gap-2"
          >
            <span class="material-symbols-outlined text-lg">lock</span>
            {{ $t('mc.change_password', 'Change Password') }}
          </button>
        </div>
      </div>
    </div>

    <!-- Edit Mode - Form -->
    <div v-if="isEditing" class="bg-white dark:bg-gray-800 rounded-2xl p-8 shadow-lg border border-gray-200 dark:border-gray-700 animate-fade-in">
      <div class="flex items-center gap-3 mb-6 border-b border-gray-100 dark:border-gray-700 pb-4">
        <span class="material-symbols-outlined text-gray-900 dark:text-white">edit_square</span>
        <h2 class="text-lg font-bold text-gray-900 dark:text-white">{{ $t('mc.edit_info', 'Edit Information') }}</h2>
      </div>

      <form @submit.prevent="saveProfile" class="space-y-6">
        <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label class="block text-sm font-bold text-gray-700 dark:text-gray-300 mb-2">{{ $t('mc.full_name', 'Full Name') }}</label>
            <input
              v-model="editForm.fullName"
              type="text"
              required
              class="w-full px-4 py-3 bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-xl focus:ring-2 focus:ring-purple-500 outline-none transition-all"
            />
          </div>
          <div>
            <label class="block text-sm font-bold text-gray-700 dark:text-gray-300 mb-2">{{ $t('mc.phone_number', 'Phone Number') }}</label>
            <input
              v-model="editForm.phone"
              type="tel"
              class="w-full px-4 py-3 bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-xl focus:ring-2 focus:ring-purple-500 outline-none transition-all"
            />
          </div>
          <div class="md:col-span-2">
            <label class="block text-sm font-bold text-gray-700 dark:text-gray-300 mb-2">{{ $t('mc.email_address', 'Email Address') }}</label>
            <input
              v-model="editForm.email"
              type="email"
              disabled
              class="w-full px-4 py-3 bg-gray-100 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl cursor-not-allowed opacity-70"
            />
            <p class="text-xs text-gray-500 mt-1">{{ $t('mc.email_cannot_change', 'Email cannot be changed contact support.') }}</p>
          </div>
        </div>

        <div class="flex items-center gap-4 pt-4">
          <button
            type="submit"
            :disabled="saving"
            class="flex-1 px-6 py-3 bg-gray-900 dark:bg-white text-white dark:text-gray-900 rounded-xl font-bold hover:opacity-90 transition-all flex items-center justify-center gap-2"
          >
            <div v-if="saving" class="w-5 h-5 border-2 border-current border-t-transparent rounded-full animate-spin"></div>
            <span v-else>{{ $t('common.save', 'Save Changes') }}</span>
          </button>
          <button
            type="button"
            @click="cancelEdit"
            :disabled="saving"
            class="px-6 py-3 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 rounded-xl font-bold hover:bg-gray-50 dark:hover:bg-gray-700 transition-all"
          >
            {{ $t('common.cancel', 'Cancel') }}
          </button>
        </div>
      </form>
    </div>

    <!-- Success Message -->
    <div 
      v-if="showSuccessMessage"
      class="fixed bottom-8 right-8 bg-green-600 text-white px-6 py-4 rounded-xl shadow-2xl flex items-center gap-3 animate-bounce z-50"
    >
      <span class="material-symbols-outlined text-2xl">check_circle</span>
      <div>
        <p class="font-bold">{{ $t('common.success', 'Success!') }}</p>
        <p class="text-sm opacity-90">{{ successMessageText }}</p>
      </div>
    </div>

    <!-- Password Change Modal -->
    <div v-if="showPasswordModal" class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm animate-fade-in">
      <div class="bg-white dark:bg-gray-800 rounded-2xl p-6 w-full max-w-md shadow-2xl border border-gray-200 dark:border-gray-700">
        <div class="flex items-center justify-between mb-6">
          <h3 class="text-xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
            <span class="material-symbols-outlined">lock_reset</span>
            {{ $t('mc.change_password', 'Change Password') }}
          </h3>
          <button @click="closePasswordModal" class="text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-white">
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
                {{ $t('mc.send_code_to', 'We will send a verification code to:') }}<br>
                <span class="font-bold text-gray-900 dark:text-white">{{ profile?.email }}</span>
             </p>
             <button 
                @click="handleRequestOTP" 
                :disabled="changingPassword"
                class="w-full px-4 py-2.5 bg-gray-900 dark:bg-white text-white dark:text-gray-900 rounded-lg font-bold hover:opacity-90 flex items-center justify-center gap-2"
             >
                <span v-if="changingPassword" class="w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin"></span>
                <span v-else>{{ $t('mc.send_code', 'Send Code') }}</span>
             </button>
        </div>

        <!-- Step 2: Verify OTP -->
        <form v-else-if="passwordStep === 2" @submit.prevent="handleVerifyOTP" class="space-y-4">
           <div class="text-center">
               <p class="text-sm text-gray-500 dark:text-gray-400">{{ $t('mc.enter_code_sent_to', 'Enter code sent to') }} {{ profile?.email }}</p>
           </div>
           <input
              v-model="passwordOtp"
              type="text"
              required
              maxlength="6"
              class="w-full px-4 py-3 bg-gray-50 dark:bg-gray-900 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-purple-500 outline-none font-mono text-xl text-center tracking-widest"
              placeholder="000000"
              @input="passwordOtp = passwordOtp.replace(/[^0-9]/g, '')"
           />
           <div class="flex gap-3">
              <button 
                 type="button" 
                 @click="passwordStep = 1"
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
                 <span v-else>{{ $t('mc.verify', 'Verify') }}</span>
              </button>
           </div>
        </form>

        <!-- Step 3: New Password -->
        <form v-else-if="passwordStep === 3" @submit.prevent="handleResetPassword" class="space-y-4">
           <div>
             <label class="block text-sm font-bold text-gray-700 dark:text-gray-300 mb-1">{{ $t('mc.new_password', 'New Password') }}</label>
             <input 
               v-model="passwordForm.newPassword"
               type="password" 
               required
               minlength="6"
               class="w-full px-4 py-2.5 bg-gray-50 dark:bg-gray-900 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-purple-500 outline-none"
             />
           </div>
           <div>
             <label class="block text-sm font-bold text-gray-700 dark:text-gray-300 mb-1">{{ $t('mc.confirm_password', 'Confirm Password') }}</label>
             <input 
               v-model="passwordForm.confirmPassword"
               type="password" 
               required
               class="w-full px-4 py-2.5 bg-gray-50 dark:bg-gray-900 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-purple-500 outline-none"
             />
           </div>
           <div class="pt-2">
             <button 
               type="submit" 
               :disabled="changingPassword"
               class="w-full px-4 py-2.5 bg-gray-900 dark:bg-white text-white dark:text-gray-900 rounded-lg font-bold hover:opacity-90 flex items-center justify-center gap-2"
             >
               <div v-if="changingPassword" class="w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin"></div>
               <span v-else>{{ $t('mc.update_password', 'Update Password') }}</span>
             </button>
           </div>
        </form>
      </div>
    </div>
  </div>
</template>

<script setup>
import { onMounted, onActivated } from 'vue';
import { useMCSettings } from '@/composables/mc/useMCSettings';

const {
  loading, saving, isEditing, profile, showSuccessMessage, successMessageText,
  showPasswordModal, passwordStep, passwordOtp, passwordForm,
  changingPassword, passwordError, passwordSuccess,
  fileInput, uploadingPhoto, editForm, avatarStyle,
  loadProfile, startEdit, cancelEdit, saveProfile,
  handlePhotoUpload, openPasswordModal, closePasswordModal,
  handleRequestOTP, handleVerifyOTP, handleResetPassword
} = useMCSettings();

onMounted(() => {
  loadProfile();
});

onActivated(() => {
  loadProfile();
});
</script>
