<template>
  <div class="space-y-6">
    <!-- Profile Hero Card -->
    <div class="bg-white dark:bg-black rounded-lg border border-gray-100 dark:border-white/10 p-8 shadow-sm">
      <div class="flex flex-col items-center">
        <!-- Avatar -->
        <div class="relative mb-6">
          <div class="w-32 h-32 rounded-full p-1 bg-white dark:bg-gray-800 border-2 border-gray-200 dark:border-gray-700">
            <div 
              class="w-full h-full rounded-full bg-cover bg-center bg-gray-100 dark:bg-gray-700"
              :style="avatarStyle"
            ></div>
          </div>
          <input 
            ref="fileInput" 
            type="file" 
            accept="image/*" 
            @change="$emit('photo-upload', $event)" 
            class="hidden"
          />
          <button 
            @click="$refs.fileInput.click()"
            class="absolute bottom-0 right-0 w-10 h-10 bg-gray-900 dark:bg-white text-white dark:text-gray-900 rounded-full shadow-md hover:bg-gray-800 dark:hover:bg-gray-100 transition-colors flex items-center justify-center"
          >
            <span class="material-symbols-outlined text-lg">photo_camera</span>
          </button>
        </div>
        
        <h1 class="text-2xl font-bold text-black dark:text-white mb-1">{{ displayName || $t('student.profile_view.default_student') }}</h1>
        <p class="text-gray-500 dark:text-gray-400 mb-6">{{ user?.email }}</p>
        
        <!-- Badges -->
        <div class="flex flex-wrap justify-center gap-2">
          <span class="px-3 py-1 rounded-full bg-blue-50 text-blue-700 border border-blue-200 text-xs font-bold uppercase tracking-wide">{{ user?.role || $t('student.profile_view.default_student') }}</span>
          <span class="px-3 py-1 rounded-full bg-green-50 text-green-700 border border-green-200 text-xs font-bold uppercase tracking-wide">{{ $t('student.profile_view.class_of') }} {{ user?.classOf || new Date().getFullYear() }}</span>
          <span v-if="user?.major" class="px-3 py-1 rounded-full bg-purple-50 text-purple-700 border border-purple-200 text-xs font-bold uppercase tracking-wide">{{ user?.major }}</span>
        </div>
      </div>
    </div>

    <!-- Edit Button -->
    <button 
      v-if="!editing"
      @click="$emit('edit-click')"
      class="w-full py-3 rounded-lg bg-black dark:bg-white text-white dark:text-black font-bold hover:bg-gray-900 dark:hover:bg-gray-100 transition-colors flex items-center justify-center gap-2 shadow-lg"
    >
      <span class="material-symbols-outlined">edit</span>
      {{ $t('student.profile_view.edit_profile_btn') }}
    </button>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue';
import { useI18n } from 'vue-i18n';
import { removeVietnameseTones } from '@/utils/helpers';

const props = defineProps({
  user: {
    type: Object,
    default: null
  },
  avatarStyle: {
    type: String,
    required: true
  },
  editing: {
    type: Boolean,
    required: true
  }
});

const { locale } = useI18n();

const displayName = computed(() => {
  const name = props.user?.fullName || '';
  if (locale.value === 'en') {
    return removeVietnameseTones(name);
  }
  return name;
});

defineEmits(['photo-upload', 'edit-click']);

const fileInput = ref(null);
</script>
