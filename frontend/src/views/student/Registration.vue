<template>
  <ResponsiveLayout
    :navigation="navigation"
    :bottom-navigation="bottomNavigation"
    :page-title="$t('nav.register')"
  >
    <div class="w-full max-w-4xl mx-auto px-4 py-6 space-y-6">
      
      <!-- Back Button -->
      <div class="flex items-center justify-between">
        <button @click="$router.push('/student/dashboard')" class="flex items-center gap-2 text-gray-600 hover:text-black dark:text-gray-400 dark:hover:text-white transition-colors">
          <span class="material-symbols-outlined">arrow_back</span>
          <span class="text-sm font-semibold">Back to Dashboard</span>
        </button>
      </div>

      <!-- Offline Banner -->
      <div v-if="!isOnline" class="bg-amber-100 dark:bg-amber-900/30 border border-amber-200 dark:border-amber-800 text-amber-800 dark:text-amber-300 px-4 py-3 rounded-xl flex items-center gap-3">
        <span class="material-symbols-outlined">wifi_off</span>
        <span class="font-medium text-sm">You're offline. Displaying cached registration information.</span>
      </div>

      <!-- Messages -->
      <div v-if="successMessage" class="p-4 rounded-lg bg-green-50 dark:bg-green-900/10 border border-green-200 dark:border-green-800 flex items-center gap-3 animate-fade-in">
        <span class="material-symbols-outlined text-green-600 dark:text-green-400">check_circle</span>
        <p class="text-green-700 dark:text-green-300 font-medium">{{ successMessage }}</p>
      </div>

      <div v-if="error" class="p-4 rounded-lg bg-red-50 dark:bg-red-900/10 border border-red-200 dark:border-red-800 flex items-center gap-3 animate-fade-in">
        <span class="material-symbols-outlined text-red-600 dark:text-red-400">error</span>
        <p class="text-red-700 dark:text-red-300 font-medium">{{ error }}</p>
      </div>

      <!-- Main Content -->
      <div class="grid lg:grid-cols-3 gap-6">
        <!-- Event Card -->
        <div class="lg:col-span-1">
          <EventDetailsCard
            :ceremonyYear="ceremonyYear"
            :settings="settings"
          />
        </div>

        <!-- Registration Status / Form -->
        <div class="lg:col-span-2">
          <!-- Existing Registration View -->
          <RegistrationStatusView
            v-if="hasRegistration && !editing"
            :registration="registration"
            :user="authStore.user"
            @edit="editing = true"
            @cancel="confirmCancel"
          />

          <!-- Registration Form -->
          <RegistrationForm
            v-else
            :editing="editing"
            :form="form"
            :loading="loading"
            @submit="submitRegistration"
            @cancel="cancelEdit"
          />
        </div>
      </div>
    </div>
  </ResponsiveLayout>
</template>

<script setup>
import { onMounted, onUnmounted } from 'vue';
import { useAuthStore } from '@/stores/auth';
import { useStudentRegistration } from '@/composables/student/useStudentRegistration';
import ResponsiveLayout from '@/components/common/ResponsiveLayout.vue';
import EventDetailsCard from '@/components/registration/EventDetailsCard.vue';
import RegistrationStatusView from '@/components/registration/RegistrationStatusView.vue';
import RegistrationForm from '@/components/registration/RegistrationForm.vue';

const authStore = useAuthStore();
const {
  registration,
  settings,
  editing,
  loading,
  error,
  successMessage,
  isOnline,
  form,
  hasRegistration,
  ceremonyYear,
  submitRegistration,
  cancelEdit,
  confirmCancel,
  initListeners,
  navigation,
  bottomNavigation
} = useStudentRegistration();

let cleanup = null;

onMounted(() => {
  cleanup = initListeners();
});

onUnmounted(() => {
  if (cleanup) cleanup();
});
</script>

<style scoped>
.animate-fade-in {
  animation: fadeIn 0.3s ease-out;
}

@keyframes fadeIn {
  from { opacity: 0; transform: translateY(-10px); }
  to { opacity: 1; transform: translateY(0); }
}
</style>
