<template>
  <div class="bg-white/60 dark:bg-white/[0.03] backdrop-blur-2xl rounded-[2.5rem] p-8 shadow-sm border border-gray-200/50 dark:border-white/5 animate-fade-in">
    <div class="flex items-center gap-3 mb-6 border-b border-gray-200/50 dark:border-white/5 pb-4">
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
            class="w-full px-4 py-3 bg-white/50 dark:bg-black/20 border-2 border-transparent rounded-xl focus:bg-white dark:focus:bg-black/40 focus:border-[#003087] dark:focus:border-blue-500 focus:ring-0 outline-none transition-all text-gray-900 dark:text-white backdrop-blur-sm"
          />
        </div>
        <div>
          <label class="block text-sm font-bold text-gray-700 dark:text-gray-300 mb-2">{{ $t('staff.settings_view.job_title', 'Job Title') }}</label>
          <input
            :value="editForm.jobTitle"
            @input="$emit('update:jobTitle', $event.target.value)"
            type="text"
            class="w-full px-4 py-3 bg-white/50 dark:bg-black/20 border-2 border-transparent rounded-xl focus:bg-white dark:focus:bg-black/40 focus:border-[#003087] dark:focus:border-blue-500 focus:ring-0 outline-none transition-all text-gray-900 dark:text-white backdrop-blur-sm"
          />
        </div>
        <div>
          <label class="block text-sm font-bold text-gray-700 dark:text-gray-300 mb-2">{{ $t('staff.settings_view.phone_number', 'Phone Number') }}</label>
          <input
            :value="editForm.phone"
            @input="$emit('update:phone', $event.target.value)"
            type="tel"
            class="w-full px-4 py-3 bg-white/50 dark:bg-black/20 border-2 border-transparent rounded-xl focus:bg-white dark:focus:bg-black/40 focus:border-[#003087] dark:focus:border-blue-500 focus:ring-0 outline-none transition-all text-gray-900 dark:text-white backdrop-blur-sm"
          />
        </div>
        <div class="md:col-span-2">
          <label class="block text-sm font-bold text-gray-700 dark:text-gray-300 mb-2">{{ $t('staff.settings_view.email_address', 'Email Address') }}</label>
          <input
            :value="editForm.email"
            @input="$emit('update:email', $event.target.value)"
            type="email"
            required
            class="w-full px-4 py-3 bg-white/50 dark:bg-black/20 border-2 border-transparent rounded-xl focus:bg-white dark:focus:bg-black/40 focus:border-[#003087] dark:focus:border-blue-500 focus:ring-0 outline-none transition-all text-gray-900 dark:text-white backdrop-blur-sm"
          />
        </div>
      </div>

      <div class="flex items-center gap-4 pt-4">
        <button
          type="submit"
          :disabled="saving"
          class="flex-1 px-6 py-3 bg-gradient-to-r from-[#003087] to-[#0052CC] text-white rounded-xl font-bold hover:opacity-90 transition-all flex items-center justify-center gap-2 shadow-md"
        >
          <div v-if="saving" class="w-5 h-5 border-2 border-current border-t-transparent rounded-full animate-spin"></div>
          <span v-else>{{ $t('staff.settings_view.save_changes', 'Save Changes') }}</span>
        </button>
        <button
          type="button"
          @click="$emit('cancel')"
          :disabled="saving"
          class="px-6 py-3 border-2 border-[#003087]/20 dark:border-blue-500/20 text-[#003087] dark:text-blue-400 rounded-xl font-bold hover:bg-white/50 dark:hover:bg-white/5 backdrop-blur-sm transition-all"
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
