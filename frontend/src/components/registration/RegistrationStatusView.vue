<template>
  <div class="bg-white dark:bg-black rounded-lg border border-gray-100 dark:border-white/10 p-8 shadow-sm">
    <div class="flex items-center justify-between mb-8">
      <h2 class="text-2xl font-bold text-black dark:text-white flex items-center gap-3">
        Your Registration
      </h2>
      <span :class="[
        'px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider',
        registration.status === 'CONFIRMED' ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400' :
        registration.status === 'PENDING' ? 'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400' :
        'bg-gray-100 text-gray-700 dark:bg-gray-700 dark:text-gray-300'
      ]">
        {{ registration.status || 'CONFIRMED' }}
      </span>
    </div>

    <div class="space-y-6">
      <div class="p-4 rounded-lg bg-gray-50 dark:bg-white/5 border border-gray-100 dark:border-white/10">
        <div class="flex items-center gap-3 mb-2">
           <span class="material-symbols-outlined text-gray-400">person</span>
           <p class="text-xs font-bold text-gray-500 uppercase tracking-wider">Student Info</p>
        </div>
        <p class="font-bold text-black dark:text-white">{{ displayName }}</p>
        <p class="text-sm text-gray-600 dark:text-gray-400">{{ user?.studentId }}</p>
      </div>

      <div class="grid md:grid-cols-2 gap-4">
        <!-- Phụ Huynh 1 -->
        <div class="p-4 rounded-lg bg-gray-50 dark:bg-white/5 border border-gray-100 dark:border-white/10">
          <p class="text-xs font-bold text-gray-500 uppercase tracking-wider mb-1">First Guest</p>
          <p class="font-bold text-black dark:text-white">{{ registration.parentName || 'Not registered' }}</p>
          <p v-if="registration.parentRelation" class="text-xs text-gray-500 capitalize mt-0.5">{{ registration.parentRelation }}</p>
        </div>
        <!-- Phụ Huynh 2 (Nếu có) -->
        <div v-if="registration.parentName2" class="p-4 rounded-lg bg-gray-50 dark:bg-white/5 border border-gray-100 dark:border-white/10">
          <p class="text-xs font-bold text-gray-500 uppercase tracking-wider mb-1">Second Guest</p>
          <p class="font-bold text-black dark:text-white">{{ registration.parentName2 }}</p>
          <p v-if="registration.parentRelation2" class="text-xs text-gray-500 capitalize mt-0.5">{{ registration.parentRelation2 }}</p>
        </div>
      </div>

      <div v-if="registration.specialNeeds" class="p-4 rounded-lg bg-gray-50 dark:bg-white/5 border border-gray-100 dark:border-white/10">
        <p class="text-xs font-bold text-gray-500 uppercase tracking-wider mb-1">Special Needs</p>
        <p class="font-medium text-black dark:text-white">{{ registration.specialNeeds }}</p>
      </div>
    </div>

    <div class="flex gap-4 mt-8 pt-8 border-t border-gray-100 dark:border-gray-700">
      <button @click="$emit('edit')" class="flex-1 px-4 py-2.5 rounded-lg border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 font-semibold hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors flex items-center justify-center gap-2">
        <span class="material-symbols-outlined text-sm">edit</span>
        Edit Details
      </button>
      <button @click="$emit('cancel')" class="px-4 py-2.5 rounded-lg border border-red-200 dark:border-red-900/50 text-red-600 dark:text-red-400 font-semibold hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors">
        Cancel Registration
      </button>
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue';
import { useI18n } from 'vue-i18n';
import { removeVietnameseTones } from '@/utils/helpers';

const props = defineProps({
  registration: {
    type: Object,
    required: true
  },
  user: {
    type: Object,
    default: null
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

defineEmits(['edit', 'cancel']);
</script>
