<template>
  <ResponsiveLayout :navigation="navigation" :bottom-navigation="bottomNavigation" :page-title="$t('staff.settings_view.title')">
    <div class="w-full max-w-4xl mx-auto px-4 py-6 space-y-6 pb-24">
      
      <!-- Profile Header / Hero -->
      <div class="rounded-[2.5rem] border border-gray-200/60 dark:border-white/10 bg-white/60 dark:bg-white/[0.03] backdrop-blur-3xl shadow-[0_8px_30px_rgb(0,0,0,0.04)] dark:shadow-[0_20px_50px_rgba(0,0,0,0.3)] p-8 transition-all duration-500">
        <div class="flex flex-col md:flex-row items-center gap-8">
          
          <!-- Avatar Section -->
          <div class="relative group">
            <div class="w-32 h-32 rounded-[1.5rem] p-1 bg-gradient-to-br from-[#003087] to-[#0052CC] shadow-[0_8px_20px_rgba(0,48,135,0.2)]">
              <div 
                class="w-full h-full rounded-[1.25rem] bg-cover bg-center border-4 border-white dark:border-gray-800"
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
            <h1 class="text-3xl font-black text-gray-900 dark:text-white mb-2">{{ profile?.fullName || $t('staff.settings_view.loading') }}</h1>
            <p class="text-gray-500 dark:text-gray-400 mb-4">{{ profile?.email }}</p>
            <div class="flex flex-wrap justify-center md:justify-start gap-2">
              <span class="px-3 py-1 bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300 rounded-full text-xs font-bold uppercase tracking-wider">
                {{ profile?.role || 'Admin' }}
              </span>
               <span class="px-3 py-1 bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-300 rounded-full text-xs font-bold uppercase tracking-wider">
                  {{ $t('staff.settings_view.active') }}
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
              {{ $t('staff.settings_view.edit_profile') }}
            </button>
            <button
              @click="openPasswordModal"
              class="px-6 py-2.5 border-2 border-gray-200 dark:border-gray-700 text-gray-700 dark:text-gray-300 rounded-xl font-bold hover:bg-gray-50 dark:hover:bg-gray-700 transition-all flex items-center justify-center gap-2"
            >
              <span class="material-symbols-outlined text-lg">lock</span>
              {{ $t('staff.settings_view.change_password') }}
            </button>
          </div>
        </div>
      </div>

      <!-- Edit Mode - Form -->
      <div v-if="isEditing" class="rounded-[2.5rem] border border-gray-200/60 dark:border-white/10 bg-white/60 dark:bg-white/[0.03] backdrop-blur-3xl shadow-[0_8px_30px_rgb(0,0,0,0.04)] dark:shadow-[0_20px_50px_rgba(0,0,0,0.3)] p-8 transition-all duration-500 animate-fade-in relative mt-6">
        <div class="flex items-center gap-3 mb-6 border-b border-gray-100 dark:border-white/10 pb-4">
          <span class="material-symbols-outlined text-[#003087] dark:text-blue-400">edit_square</span>
          <h2 class="text-lg font-black text-gray-900 dark:text-white uppercase tracking-widest">{{ $t('staff.settings_view.edit_information') }}</h2>
        </div>

        <form @submit.prevent="saveProfile" class="space-y-6">
          <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label class="block text-sm font-bold text-gray-700 dark:text-gray-300 mb-2">{{ $t('staff.settings_view.full_name') }}</label>
              <input
                v-model="editForm.fullName"
                type="text"
                required
                class="w-full px-4 py-3 bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-xl focus:ring-2 focus:ring-gray-900 dark:focus:ring-white outline-none transition-all"
              />
            </div>
            <div>
              <label class="block text-sm font-bold text-gray-700 dark:text-gray-300 mb-2">{{ $t('staff.settings_view.phone_number') }}</label>
              <input
                v-model="editForm.phone"
                type="tel"
                class="w-full px-4 py-3 bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-xl focus:ring-2 focus:ring-gray-900 dark:focus:ring-white outline-none transition-all"
              />
            </div>
            <div class="md:col-span-2">
              <label class="block text-sm font-bold text-gray-700 dark:text-gray-300 mb-2">{{ $t('staff.settings_view.email_address') }}</label>
              <input
                v-model="editForm.email"
                type="email"
                disabled
                class="w-full px-4 py-3 bg-gray-100 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl cursor-not-allowed opacity-70"
              />
              <p class="text-xs text-gray-500 mt-1">{{ $t('staff.settings_view.email_cannot_change') }}</p>
            </div>
          </div>
        </form>
      </div>

      <!-- Floating Action Bar for Edit Mode -->
      <transition name="slide-up">
        <div v-if="isEditing" class="fixed bottom-0 sm:bottom-6 left-0 sm:left-1/2 sm:ml-40 lg:ml-0 sm:-translate-x-1/2 w-full sm:w-auto z-[60] px-4">
          <div class="border border-gray-200/60 dark:border-white/10 shadow-[0_-10px_40px_rgba(0,0,0,0.1)] dark:shadow-[0_20px_50px_rgba(0,0,0,0.5)] p-4 flex flex-col sm:flex-row items-center justify-between gap-4 rounded-t-[2.5rem] sm:rounded-full bg-white/90 dark:bg-gray-900/90 backdrop-blur-3xl w-full">
              <span class="text-sm font-bold text-gray-700 dark:text-gray-300 hidden sm:block whitespace-nowrap pl-4">{{ $t('staff.settings_view.unsaved_changes') }}</span>
              <div class="flex items-center gap-3 w-full sm:w-auto">
                <button
                  type="button"
                  @click="cancelEdit"
                  :disabled="saving"
                  class="flex-1 sm:flex-none px-6 py-2.5 border-2 border-gray-200 dark:border-gray-700 text-gray-700 dark:text-gray-300 rounded-full font-bold hover:bg-gray-100 dark:hover:bg-gray-800 transition-all text-sm"
                >
                  {{ $t('common.cancel') }}
                </button>
                <button
                  @click="saveProfile"
                  :disabled="saving"
                  class="flex-1 sm:flex-none px-8 py-2.5 bg-gradient-to-r from-[#003087] to-[#0052CC] text-white rounded-full font-bold shadow-[0_4px_15px_rgba(0,48,135,0.4)] hover:shadow-[0_6px_20px_rgba(0,48,135,0.6)] hover:scale-105 active:scale-95 transition-all flex items-center justify-center gap-2 text-sm"
                >
                  <div v-if="saving" class="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                  <span v-else>{{ $t('staff.settings_view.save_changes') }}</span>
                </button>
              </div>
          </div>
        </div>
      </transition>

      <!-- Success Message -->
      <div 
        v-if="showSuccessMessage"
        class="fixed bottom-8 right-8 bg-green-600 text-white px-6 py-4 rounded-xl shadow-2xl flex items-center gap-3 animate-bounce z-50"
      >
        <span class="material-symbols-outlined text-2xl">check_circle</span>
        <div>
          <p class="font-bold">{{ $t('common.success') }}!</p>
          <p class="text-sm opacity-90">{{ successMessageText }}</p>
        </div>
      </div>

      <!-- System Settings Section -->
      <SystemSettings />

      <!-- Password Change Modal -->
      <PasswordChangeModal
        :show="showPasswordModal"
        :email="profile?.email"
        v-model:step="passwordStep"
        v-model:otp="passwordOtp"
        v-model:form="passwordForm"
        :loading="changingPassword"
        :error="passwordError"
        :success="passwordSuccess"
        @close="closePasswordModal"
        @request-otp="handleRequestOTP"
        @verify-otp="handleVerifyOTP"
        @reset-password="handleResetPassword"
      />
    </div>
  </ResponsiveLayout>
</template>

<script setup>
import { useAdminNavigation } from '@/composables/admin/useAdminNavigation';

const { navigation, bottomNavigation } = useAdminNavigation();
import { useAdminSettings } from '@/composables/admin/useAdminSettings';
import SystemSettings from '@/components/admin/SystemSettings.vue';
import ResponsiveLayout from '@/components/common/ResponsiveLayout.vue';
import PasswordChangeModal from '@/components/admin/PasswordChangeModal.vue';

import { computed } from 'vue';
import { useI18n } from 'vue-i18n';

const { t } = useI18n();

const {
  loading,
  saving,
  isEditing,
  profile,
  showSuccessMessage,
  successMessageText,
  showPasswordModal,
  passwordStep,
  passwordOtp,
  passwordForm,
  changingPassword,
  passwordError,
  passwordSuccess,
  uploadingPhoto,
  editForm,
  avatarStyle,
  startEdit,
  cancelEdit,
  saveProfile,
  handlePhotoUpload,
  openPasswordModal,
  closePasswordModal,
  handleRequestOTP,
  handleVerifyOTP,
  handleResetPassword
} = useAdminSettings();
</script>

<style scoped>
.animate-fade-in { animation: fadeIn 0.3s ease-out; }
@keyframes fadeIn { from { opacity: 0; transform: translateY(-10px); } to { opacity: 1; transform: translateY(0); } }
</style>
