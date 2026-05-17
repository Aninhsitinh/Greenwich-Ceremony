<template>
  <div class="bg-white dark:bg-black rounded-lg border border-gray-100 dark:border-white/10 p-6 animate-fade-in shadow-sm">
    <div class="flex items-center gap-3 mb-6 border-b border-gray-55 dark:border-white/10 pb-4">
      <div class="w-10 h-10 rounded-lg bg-gray-50 dark:bg-white/5 flex items-center justify-center">
        <span class="material-symbols-outlined text-black dark:text-white">person</span>
      </div>
      <h2 class="text-lg font-bold text-black dark:text-white">Personal Information</h2>
    </div>

    <form @submit.prevent="$emit('submit')" class="space-y-4">
      <!-- Student ID (Read-only) -->
      <div>
        <label class="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-1.5 uppercase text-xs tracking-wider">
          Student ID
        </label>
        <input
          :value="user?.studentId"
          disabled
          class="w-full px-4 py-2.5 bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-lg text-gray-500 dark:text-gray-400 cursor-not-allowed"
        />
      </div>

      <!-- Full Name -->
      <div>
        <label class="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-1.5 uppercase text-xs tracking-wider">
          Full Name *
        </label>
        <input
          :value="formData.fullName"
          @input="$emit('update:fullName', $event.target.value)"
          type="text"
          required
          class="w-full px-4 py-2.5 bg-white dark:bg-black border border-gray-300 dark:border-white/20 rounded-lg text-black dark:text-white focus:ring-2 focus:ring-black dark:focus:ring-white focus:border-transparent transition-all"
        />
      </div>

      <!-- Email -->
      <div>
        <label class="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-1.5 uppercase text-xs tracking-wider">
          Email
        </label>
        <input
          :value="user?.email"
          disabled
          class="w-full px-4 py-2.5 bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-lg text-gray-500 dark:text-gray-400 cursor-not-allowed"
        />
      </div>

      <!-- Phone Number -->
      <div>
        <label class="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-1.5 uppercase text-xs tracking-wider">
          Phone Number
        </label>
        <input
          :value="formData.phoneNumber"
          @input="$emit('update:phoneNumber', $event.target.value)"
          type="tel"
          class="w-full px-4 py-2.5 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-lg text-gray-900 dark:text-white focus:ring-2 focus:ring-gray-900 dark:focus:ring-white focus:border-transparent transition-all"
        />
      </div>

      <!-- Class Of -->
      <div>
        <label class="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-1.5 uppercase text-xs tracking-wider">
          Class Of
        </label>
        <input
          :value="formData.classOf"
          @input="$emit('update:classOf', Number($event.target.value))"
          type="number"
          min="2020"
          max="2030"
          class="w-full px-4 py-2.5 bg-white dark:bg-black border border-gray-300 dark:border-white/20 rounded-lg text-black dark:text-white focus:ring-2 focus:ring-black dark:focus:ring-white focus:border-transparent transition-all"
        />
      </div>

      <!-- Major (Read-only) -->
      <div>
        <label class="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-1.5 uppercase text-xs tracking-wider">
          Major
        </label>
        <input
          :value="user?.major"
          disabled
          class="w-full px-4 py-2.5 bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-lg text-gray-500 dark:text-gray-400 cursor-not-allowed"
        />
      </div>

      <!-- 🌟 Career Spotlight Section -->
      <div class="pt-4 border-t border-gray-100 dark:border-gray-700">
        <div class="flex items-center gap-2 mb-3">
          <span class="text-lg">🌟</span>
          <div>
            <p class="text-sm font-bold text-black dark:text-white">Career Spotlight <span class="text-gray-400 font-normal">(Tùy chọn)</span></p>
            <p class="text-xs text-amber-600 dark:text-amber-400">Thông tin này sẽ được hiển thị vinh danh khi bạn bước lên sân khấu nhận bằng</p>
          </div>
        </div>
        <div class="grid sm:grid-cols-2 gap-4">
          <div>
            <label class="block text-xs font-semibold text-gray-500 dark:text-gray-400 mb-1.5 uppercase tracking-wider">Vị trí công việc</label>
            <input
              :value="formData.jobPosition"
              @input="$emit('update:jobPosition', $event.target.value)"
              type="text"
              placeholder="Ví dụ: Software Engineer"
              class="w-full px-4 py-2.5 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-lg text-gray-900 dark:text-white focus:ring-2 focus:ring-amber-500 focus:border-transparent transition-all text-sm"
            />
          </div>
          <div>
            <label class="block text-xs font-semibold text-gray-500 dark:text-gray-400 mb-1.5 uppercase tracking-wider">Tên công ty</label>
            <input
              :value="formData.jobCompany"
              @input="$emit('update:jobCompany', $event.target.value)"
              type="text"
              placeholder="Ví dụ: Google Vietnam"
              class="w-full px-4 py-2.5 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-lg text-gray-900 dark:text-white focus:ring-2 focus:ring-amber-500 focus:border-transparent transition-all text-sm"
            />
          </div>
        </div>
      </div>

      <!-- Action Buttons -->
      <div class="flex gap-3 pt-4">
        <button
          type="button"
          @click="$emit('cancel')"
          class="px-6 py-2.5 rounded-lg border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 font-semibold hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
        >
          {{ $t('common.cancel') }}
        </button>
        <button
          type="submit"
          :disabled="loading"
          class="flex-1 py-2.5 rounded-lg bg-black dark:bg-white text-white dark:text-black font-bold hover:bg-gray-900 dark:hover:bg-gray-100 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
        >
          <div v-if="loading" class="w-5 h-5 border-2 border-current border-t-transparent rounded-full animate-spin"></div>
          <template v-else>
            <span class="material-symbols-outlined text-lg">save</span>
            {{ $t('common.save') }} Changes
          </template>
        </button>
      </div>
    </form>
  </div>
</template>

<script setup>
defineProps({
  user: {
    type: Object,
    default: null
  },
  formData: {
    type: Object,
    required: true
  },
  loading: {
    type: Boolean,
    required: true
  }
});

defineEmits([
  'submit',
  'cancel',
  'update:fullName',
  'update:phoneNumber',
  'update:classOf',
  'update:jobPosition',
  'update:jobCompany'
]);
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
