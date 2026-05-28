<template>
  <div class="bg-white dark:bg-gray-800 rounded-2xl p-8 shadow-lg border border-gray-200 dark:border-gray-700 animate-fade-in">
    <div class="flex items-center gap-3 mb-6 border-b border-gray-100 dark:border-gray-700 pb-4">
      <span class="material-symbols-outlined text-gray-900 dark:text-white">edit_square</span>
      <h2 class="text-lg font-bold text-gray-900 dark:text-white">{{ $t('staff.settings_view.edit_information', 'Edit Information') }}</h2>
    </div>

    <form @submit.prevent="$emit('save')" class="space-y-6">
      <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div>
          <label class="block text-sm font-bold text-gray-700 dark:text-gray-300 mb-2">{{ $t('staff.settings_view.full_name', 'Full Name') }}</label>
          <input
            :value="editForm.fullName"
            @input="$emit('update:fullName', $event.target.value)"
            type="text"
            required
            class="w-full px-4 py-3 bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-xl focus:ring-2 focus:ring-gray-900 dark:focus:ring-white outline-none transition-all text-gray-900 dark:text-white"
          />
        </div>
        <div>
          <label class="block text-sm font-bold text-gray-700 dark:text-gray-300 mb-2">{{ $t('staff.settings_view.job_title', 'Job Title') }}</label>
          <input
            :value="editForm.jobTitle"
            @input="$emit('update:jobTitle', $event.target.value)"
            type="text"
            class="w-full px-4 py-3 bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-xl focus:ring-2 focus:ring-gray-900 dark:focus:ring-white outline-none transition-all text-gray-900 dark:text-white"
          />
        </div>
        <div>
          <label class="block text-sm font-bold text-gray-700 dark:text-gray-300 mb-2">{{ $t('staff.settings_view.phone_number', 'Phone Number') }}</label>
          <input
            :value="editForm.phone"
            @input="$emit('update:phone', $event.target.value)"
            type="tel"
            class="w-full px-4 py-3 bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-xl focus:ring-2 focus:ring-gray-900 dark:focus:ring-white outline-none transition-all text-gray-900 dark:text-white"
          />
        </div>
        <div class="md:col-span-2">
          <label class="block text-sm font-bold text-gray-700 dark:text-gray-300 mb-2">{{ $t('staff.settings_view.email_address', 'Email Address') }}</label>
          <input
            :value="editForm.email"
            @input="$emit('update:email', $event.target.value)"
            type="email"
            required
            class="w-full px-4 py-3 bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-xl focus:ring-2 focus:ring-gray-900 dark:focus:ring-white outline-none transition-all text-gray-900 dark:text-white"
          />
        </div>
      </div>

      <div class="flex items-center gap-4 pt-4">
        <button
          type="submit"
          :disabled="saving"
          class="flex-1 px-6 py-3 bg-gray-900 dark:bg-white text-white dark:text-gray-900 rounded-xl font-bold hover:opacity-90 transition-all flex items-center justify-center gap-2"
        >
          <div v-if="saving" class="w-5 h-5 border-2 border-current border-t-transparent rounded-full animate-spin"></div>
          <span v-else>{{ $t('staff.settings_view.save_changes', 'Save Changes') }}</span>
        </button>
        <button
          type="button"
          @click="$emit('cancel')"
          :disabled="saving"
          class="px-6 py-3 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 rounded-xl font-bold hover:bg-gray-50 dark:hover:bg-gray-700 transition-all"
        >
          {{ $t('common.cancel', 'Cancel') }}
        </button>
      </div>
    </form>
  </div>
</template>

<script setup>
defineProps({
  editForm: {
    type: Object,
    required: true
  },
  saving: {
    type: Boolean,
    required: true
  }
});

defineEmits(['save', 'cancel', 'update:fullName', 'update:jobTitle', 'update:phone', 'update:email']);
</script>
