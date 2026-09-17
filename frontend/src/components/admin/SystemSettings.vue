<template>
  <div class="rounded-[2.5rem] border border-gray-200/60 dark:border-white/10 bg-white/60 dark:bg-white/[0.03] backdrop-blur-3xl shadow-[0_8px_30px_rgb(0,0,0,0.04)] dark:shadow-[0_20px_50px_rgba(0,0,0,0.3)] p-8 transition-all duration-500 mt-6">
    <div class="flex items-center justify-between mb-8">
      <div class="flex items-center gap-3">
        <h2 class="text-2xl font-black text-gray-900 dark:text-white flex items-center gap-3">
          <div class="w-12 h-12 rounded-[1.25rem] bg-gradient-to-br from-[#003087] to-[#0052CC] flex items-center justify-center shadow-[0_4px_10px_rgba(0,48,135,0.3)]">
            <span class="material-symbols-outlined text-white text-2xl">settings_system_daydream</span>
          </div>
          {{ $t('admin.settings') }}
        </h2>
        <span class="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300 border border-blue-200 dark:border-blue-800">
          <span class="material-symbols-outlined text-[14px]">location_on</span>
          Cơ sở {{ currentCampus }}
        </span>
      </div>
    </div>

    <div v-if="loading" class="text-center py-12">
      <div class="inline-block w-12 h-12 border-4 border-blue-200 border-t-blue-600 rounded-full animate-spin"></div>
    </div>

    <form v-else @submit.prevent="saveSettings" class="space-y-6">
      <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
        <!-- Ceremony Date -->
        <div>
          <label class="block text-sm font-bold text-gray-700 dark:text-gray-300 mb-2">{{ $t('staff.settings_view.ceremony_date_time') }}</label>
          <div class="relative">
            <div class="absolute inset-y-0 left-0 flex items-center pl-4 pointer-events-none">
              <span class="material-symbols-outlined text-blue-500">event</span>
            </div>
            <input
              v-model="settings.ceremonyDate"
              type="datetime-local"
              required
              class="w-full pl-12 pr-4 py-4 bg-gray-50 dark:bg-gray-700 border-2 border-gray-200 dark:border-gray-600 rounded-xl focus:border-blue-500 focus:bg-white dark:focus:bg-gray-600 transition-all text-gray-900 dark:text-white font-medium"
            />
          </div>
          <p class="text-xs text-gray-500 mt-2">This date controls the countdown timer on the student dashboard.</p>
        </div>

        <!-- Registration Deadline -->
        <div>
          <label class="block text-sm font-bold text-gray-700 dark:text-gray-300 mb-2">{{ $t('staff.settings_view.registration_deadline') }}</label>
          <div class="relative">
            <div class="absolute inset-y-0 left-0 flex items-center pl-4 pointer-events-none">
              <span class="material-symbols-outlined text-red-500">timer_off</span>
            </div>
            <input
              v-model="settings.registrationDeadline"
              type="datetime-local"
              required
              class="w-full pl-12 pr-4 py-4 bg-gray-50 dark:bg-gray-700 border-2 border-gray-200 dark:border-gray-600 rounded-xl focus:border-red-500 focus:bg-white dark:focus:bg-gray-600 transition-all text-gray-900 dark:text-white font-medium"
            />
          </div>
        </div>

        <!-- Gown Collection Start -->
        <div>
          <label class="block text-sm font-bold text-gray-700 dark:text-gray-300 mb-2">{{ $t('staff.settings_view.gown_collection_start') }}</label>
          <div class="relative">
            <div class="absolute inset-y-0 left-0 flex items-center pl-4 pointer-events-none">
              <span class="material-symbols-outlined text-amber-500">checkroom</span>
            </div>
            <input
              v-model="settings.gownCollectionStartDate"
              type="datetime-local"
              required
              class="w-full pl-12 pr-4 py-4 bg-gray-50 dark:bg-gray-700 border-2 border-gray-200 dark:border-gray-600 rounded-xl focus:border-amber-500 focus:bg-white dark:focus:bg-gray-600 transition-all text-gray-900 dark:text-white font-medium"
            />
          </div>
        </div>

        <!-- Gown Collection End -->
        <div>
          <label class="block text-sm font-bold text-gray-700 dark:text-gray-300 mb-2">{{ $t('staff.settings_view.gown_collection_end') }}</label>
          <div class="relative">
            <div class="absolute inset-y-0 left-0 flex items-center pl-4 pointer-events-none">
              <span class="material-symbols-outlined text-amber-500">schedule</span>
            </div>
            <input
              v-model="settings.gownCollectionEndDate"
              type="datetime-local"
              required
              class="w-full pl-12 pr-4 py-4 bg-gray-50 dark:bg-gray-700 border-2 border-gray-200 dark:border-gray-600 rounded-xl focus:border-amber-500 focus:bg-white dark:focus:bg-gray-600 transition-all text-gray-900 dark:text-white font-medium"
            />
          </div>
        </div>

        <!-- Ceremony Location -->
        <div>
          <label class="block text-sm font-bold text-gray-700 dark:text-gray-300 mb-2">{{ $t('staff.settings_view.ceremony_location') }}</label>
          <div class="relative">
            <div class="absolute inset-y-0 left-0 flex items-center pl-4 pointer-events-none">
              <span class="material-symbols-outlined text-blue-500">location_on</span>
            </div>
            <input
              v-model="settings.ceremonyLocation"
              type="text"
              class="w-full pl-12 pr-4 py-4 bg-gray-50 dark:bg-gray-700 border-2 border-gray-200 dark:border-gray-600 rounded-xl focus:border-blue-500 focus:bg-white dark:focus:bg-gray-600 transition-all text-gray-900 dark:text-white font-medium"
              placeholder="e.g. University Arena"
            />
          </div>
          <div class="mt-2 relative">
             <div class="absolute inset-y-0 left-0 flex items-center pl-4 pointer-events-none">
              <span class="material-symbols-outlined text-blue-400 text-sm">link</span>
            </div>
            <input
              v-model="settings.ceremonyMapLink"
              type="url"
              class="w-full pl-10 pr-4 py-2 text-sm bg-gray-50 dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-lg focus:border-blue-500 focus:bg-white dark:focus:bg-gray-600 transition-all text-gray-700 dark:text-gray-300"
              placeholder="Google Maps Link"
            />
          </div>
        </div>

        <!-- Gown Collection Location -->
        <div>
          <label class="block text-sm font-bold text-gray-700 dark:text-gray-300 mb-2">{{ $t('staff.settings_view.gown_collection_location') }}</label>
          <div class="relative">
            <div class="absolute inset-y-0 left-0 flex items-center pl-4 pointer-events-none">
              <span class="material-symbols-outlined text-amber-500">location_on</span>
            </div>
            <input
              v-model="settings.gownCollectionLocation"
              type="text"
              class="w-full pl-12 pr-4 py-4 bg-gray-50 dark:bg-gray-700 border-2 border-gray-200 dark:border-gray-600 rounded-xl focus:border-amber-500 focus:bg-white dark:focus:bg-gray-600 transition-all text-gray-900 dark:text-white font-medium"
              placeholder="e.g. Building A, Room 101"
            />
          </div>
          <div class="mt-2 relative">
             <div class="absolute inset-y-0 left-0 flex items-center pl-4 pointer-events-none">
              <span class="material-symbols-outlined text-amber-400 text-sm">link</span>
            </div>
            <input
              v-model="settings.gownCollectionMapLink"
              type="url"
              class="w-full pl-10 pr-4 py-2 text-sm bg-gray-50 dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-lg focus:border-amber-500 focus:bg-white dark:focus:bg-gray-600 transition-all text-gray-700 dark:text-gray-300"
              placeholder="Google Maps Link"
            />
          </div>
        </div>

        <!-- Rehearsal Date -->
        <div>
          <label class="block text-sm font-bold text-gray-700 dark:text-gray-300 mb-2">{{ $t('staff.settings_view.rehearsal_date_time') }}</label>
          <div class="relative">
            <div class="absolute inset-y-0 left-0 flex items-center pl-4 pointer-events-none">
              <span class="material-symbols-outlined text-purple-500">event</span>
            </div>
            <input
              v-model="settings.rehearsalDate"
              type="datetime-local"
              class="w-full pl-12 pr-4 py-4 bg-gray-50 dark:bg-gray-700 border-2 border-gray-200 dark:border-gray-600 rounded-xl focus:border-purple-500 focus:bg-white dark:focus:bg-gray-600 transition-all text-gray-900 dark:text-white font-medium"
            />
          </div>
        </div>

        <!-- Rehearsal Location -->
        <div>
          <label class="block text-sm font-bold text-gray-700 dark:text-gray-300 mb-2">{{ $t('staff.settings_view.rehearsal_location') }}</label>
          <div class="relative">
            <div class="absolute inset-y-0 left-0 flex items-center pl-4 pointer-events-none">
              <span class="material-symbols-outlined text-purple-500">location_on</span>
            </div>
            <input
              v-model="settings.rehearsalLocation"
              type="text"
              class="w-full pl-12 pr-4 py-4 bg-gray-50 dark:bg-gray-700 border-2 border-gray-200 dark:border-gray-600 rounded-xl focus:border-purple-500 focus:bg-white dark:focus:bg-gray-600 transition-all text-gray-900 dark:text-white font-medium"
              placeholder="e.g. Main Hall"
            />
          </div>
           <div class="mt-2 relative">
             <div class="absolute inset-y-0 left-0 flex items-center pl-4 pointer-events-none">
              <span class="material-symbols-outlined text-purple-400 text-sm">link</span>
            </div>
            <input
              v-model="settings.rehearsalMapLink"
              type="url"
              class="w-full pl-10 pr-4 py-2 text-sm bg-gray-50 dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-lg focus:border-purple-500 focus:bg-white dark:focus:bg-gray-600 transition-all text-gray-700 dark:text-gray-300"
              placeholder="Google Maps Link"
            />
          </div>
        </div>
      </div>

      <div class="flex justify-end pt-4">
        <button
          type="submit"
          :disabled="saving"
          class="px-8 py-4 bg-gradient-to-r from-[#003087] to-[#0052CC] text-white rounded-xl font-black text-lg shadow-[0_4px_15px_rgba(0,48,135,0.4)] hover:shadow-[0_6px_20px_rgba(0,48,135,0.6)] hover:scale-105 transition-all transform disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
        >
          <span class="material-symbols-outlined" v-if="!saving">save</span>
          <div v-else class="w-6 h-6 border-3 border-white border-t-transparent rounded-full animate-spin"></div>
          {{ saving ? $t('staff.settings_view.updating_settings') : $t('staff.settings_view.update_settings') }}
        </button>
      </div>
    </form>
    
    <!-- Success Message -->
    <div 
        v-if="showSuccessMessage"
        class="fixed bottom-8 right-8 bg-gradient-to-r from-emerald-500 to-teal-500 text-white px-6 py-4 rounded-2xl shadow-2xl flex items-center gap-3 animate-bounce z-50"
      >
        <span class="material-symbols-outlined text-3xl">check_circle</span>
        <div>
          <p class="font-bold">{{ $t('staff.settings_view.settings_updated') }}</p>
          <p class="text-sm opacity-90">{{ $t('staff.settings_view.settings_saved') }}</p>
        </div>
      </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue';
import { useAuthStore } from '@/stores/auth';
import { useToast } from 'vue-toastification';
import api from '@/services/api';

const toast = useToast();
const authStore = useAuthStore();
const currentCampus = computed(() => authStore.user?.campus || 'HCM');

const loading = ref(true);
const saving = ref(false);
const showSuccessMessage = ref(false);

const settings = ref({
  ceremonyDate: '',
  ceremonyLocation: '',
  ceremonyMapLink: '',
  registrationDeadline: '',
  gownCollectionStartDate: '',
  gownCollectionEndDate: '',
  gownCollectionLocation: '',
  gownCollectionMapLink: '',
  rehearsalDate: '',
  rehearsalLocation: '',
  rehearsalMapLink: ''
});

// Format date for datetime-local input
const formatDateForInput = (dateString) => {
  if (!dateString) return '';
  const date = new Date(dateString);
  const offset = date.getTimezoneOffset();
  const localDate = new Date(date.getTime() - (offset * 60 * 1000));
  return localDate.toISOString().slice(0, 16);
};

// Load settings
const loadSettings = async () => {
  loading.value = true;
  try {
    const response = await api.get(`/settings/${currentCampus.value}`);
    if (response.data.success) {
      const data = response.data.data;
      settings.value = {
        ceremonyDate: formatDateForInput(data.ceremonyDate),
        ceremonyLocation: data.ceremonyLocation || '',
        ceremonyMapLink: data.ceremonyMapLink || '',
        registrationDeadline: formatDateForInput(data.registrationDeadline),
        gownCollectionStartDate: formatDateForInput(data.gownCollectionStartDate),
        gownCollectionEndDate: formatDateForInput(data.gownCollectionEndDate),
        gownCollectionLocation: data.gownCollectionLocation || '',
        gownCollectionMapLink: data.gownCollectionMapLink || '',
        rehearsalDate: formatDateForInput(data.rehearsalDate),
        rehearsalLocation: data.rehearsalLocation || '',
        rehearsalMapLink: data.rehearsalMapLink || ''
      };
    }
  } catch (error) {
    console.error('Error loading settings:', error);
  } finally {
    loading.value = false;
  }
};

// Save settings
const saveSettings = async () => {
  saving.value = true;
  try {
    const response = await api.put(`/settings/${currentCampus.value}`, settings.value);
    if (response.data.success) {
      showSuccessMessage.value = true;
      toast.success(`Cài đặt hệ thống cơ sở ${currentCampus.value} đã lưu thành công!`);
      setTimeout(() => {
        showSuccessMessage.value = false;
      }, 3000);
    }
  } catch (error) {
    console.error('Error saving settings:', error);
    toast.error('Failed to save settings');
  } finally {
    saving.value = false;
  }
};

onMounted(() => {
  loadSettings();
});
</script>
