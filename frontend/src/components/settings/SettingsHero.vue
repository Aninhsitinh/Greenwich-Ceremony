<template>
  <div class="bg-white/60 dark:bg-white/[0.03] backdrop-blur-2xl rounded-[2.5rem] p-8 shadow-sm border border-gray-200/50 dark:border-white/5">
    <div class="flex flex-col md:flex-row items-center gap-8">
      
      <!-- Avatar Section -->
      <div class="relative group">
        <div class="w-32 h-32 rounded-full p-1 bg-gradient-to-tr from-[#003087] to-[#0052CC]">
          <div 
            class="w-full h-full rounded-full bg-cover bg-center border-4 border-white dark:border-gray-800"
            :style="avatarStyle"
          ></div>
        </div>
        
        <!-- Upload Button -->
        <button 
          @click="$refs.fileInput.click()"
          class="absolute bottom-0 right-0 p-2 bg-[#003087] text-white rounded-full shadow-lg hover:bg-blue-600 transition-colors"
          :class="{ 'opacity-50 cursor-wait': uploadingPhoto }"
          :disabled="uploadingPhoto"
        >
          <span class="material-symbols-outlined text-lg">photo_camera</span>
        </button>
        <input 
          ref="fileInput" 
          type="file" 
          accept="image/*" 
          @change="$emit('upload', $event)" 
          class="hidden"
        />
      </div>

      <div class="text-center md:text-left flex-1">
        <h1 class="text-3xl font-black text-gray-900 dark:text-white mb-2">{{ profile?.fullName || $t('common.loading', 'Loading...') }}</h1>
        <p class="text-gray-500 dark:text-gray-400 mb-4">{{ profile?.email }}</p>
        <div class="flex flex-wrap justify-center md:justify-start gap-2">
          <span class="px-3 py-1 bg-blue-100 dark:bg-blue-900/30 text-[#003087] dark:text-blue-300 rounded-full text-xs font-bold uppercase tracking-wider">
            {{ profile?.jobTitle || $t('staff.settings_view.mentor', 'Mentor') }}
          </span>
          <span class="px-3 py-1 bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-300 rounded-full text-xs font-bold uppercase tracking-wider">
            {{ profile?.status === 'active' ? $t('staff.settings_view.active', 'Active') : profile?.status || $t('staff.settings_view.active', 'Active') }}
          </span>
        </div>
      </div>

      <div class="flex flex-col gap-3 w-full md:w-auto">
        <button
          v-if="!isEditing"
          @click="$emit('edit')"
          class="px-6 py-2.5 bg-gradient-to-r from-[#003087] to-[#0052CC] text-white rounded-xl font-bold hover:opacity-90 transition-all flex items-center justify-center gap-2 shadow-md"
        >
          <span class="material-symbols-outlined text-lg">edit</span>
          {{ $t('staff.settings_view.edit_profile', 'Edit Profile') }}
        </button>
        <button
          @click="$emit('change-password')"
          class="px-6 py-2.5 border-2 border-[#003087]/20 dark:border-blue-500/20 text-[#003087] dark:text-blue-400 rounded-xl font-bold hover:bg-white/50 dark:hover:bg-white/5 backdrop-blur-sm transition-all flex items-center justify-center gap-2"
        >
          <span class="material-symbols-outlined text-lg">lock</span>
          {{ $t('staff.settings_view.change_password', 'Change Password') }}
        </button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue';

defineProps({
  profile: {
    type: Object,
    default: null
  },
  avatarStyle: {
    type: String,
    required: true
  },
  uploadingPhoto: {
    type: Boolean,
    required: true
  },
  isEditing: {
    type: Boolean,
    required: true
  }
});

defineEmits(['upload', 'edit', 'change-password']);

const fileInput = ref(null);
</script>
