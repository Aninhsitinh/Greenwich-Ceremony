<template>
  <div class="bg-white dark:bg-black rounded-lg border border-gray-100 dark:border-white/10 p-8 shadow-sm">
    <h2 class="text-2xl font-bold text-black dark:text-white mb-6">
      {{ editing ? 'Update Registration' : 'Confirm Attendance' }}
    </h2>

    <form @submit.prevent="$emit('submit')" class="space-y-6">

      <!-- Parent Info Banner -->
      <div class="p-4 rounded-lg bg-indigo-50 dark:bg-indigo-900/10 border border-indigo-200 dark:border-indigo-800/30">
        <div class="flex items-start gap-3">
          <span class="material-symbols-outlined text-indigo-500 mt-0.5 flex-shrink-0">group</span>
          <div>
            <p class="text-sm font-bold text-indigo-800 dark:text-indigo-300">Tối đa 2 Phụ Huynh Đi Kèm</p>
            <p class="text-xs text-indigo-600 dark:text-indigo-400 mt-1">Mỗi sinh viên được đăng ký tối đa <strong>2 phụ huynh</strong>. Staff sẽ bố trí ghế ngồi cho phụ huynh tại khu vực dành riêng sau khi bạn hoàn tất thanh toán.</p>
          </div>
        </div>
      </div>

      <!-- Parent Info Form -->
      <div class="p-5 rounded-lg bg-gray-50 dark:bg-white/5 border border-gray-100 dark:border-white/10 space-y-5">

        <!-- Phụ Huynh 1 -->
        <div>
          <label class="block text-sm font-bold text-black dark:text-gray-300 mb-3 flex items-center gap-2">
            <span class="w-6 h-6 rounded-full bg-indigo-100 text-indigo-700 text-xs font-black flex items-center justify-center">1</span>
            Phụ Huynh Thứ Nhất
            <span class="text-xs font-normal text-gray-400">(Tuỳ chọn)</span>
          </label>
          <div class="space-y-3">
            <div>
              <label class="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1">Họ và tên</label>
              <input
                :value="form.parentName"
                @input="form.parentName = $event.target.value"
                type="text"
                placeholder="VD: Nguyễn Văn A"
                class="w-full px-3 py-2 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none transition-all dark:text-white"
              />
            </div>
            <div>
              <label class="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1">Quan hệ với sinh viên</label>
              <select 
                :value="form.parentRelation"
                @change="form.parentRelation = $event.target.value"
                class="w-full px-3 py-2 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-lg text-sm outline-none dark:text-white"
              >
                <option value="">-- Chọn quan hệ --</option>
                <option value="parent">Cha / Mẹ</option>
                <option value="sibling">Anh / Chị / Em</option>
                <option value="friend">Bạn bè</option>
                <option value="other">Khác</option>
              </select>
            </div>
          </div>
        </div>

        <hr class="border-gray-200 dark:border-gray-700" />

        <!-- Phụ Huynh 2 -->
        <div>
          <label class="block text-sm font-bold text-black dark:text-gray-300 mb-3 flex items-center gap-2">
            <span class="w-6 h-6 rounded-full bg-purple-100 text-purple-700 text-xs font-black flex items-center justify-center">2</span>
            Phụ Huynh Thứ Hai
            <span class="text-xs font-normal text-gray-400">(Tuỳ chọn)</span>
          </label>
          <div class="space-y-3">
            <div>
              <label class="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1">Họ và tên</label>
              <input
                :value="form.parentName2"
                @input="form.parentName2 = $event.target.value"
                type="text"
                placeholder="VD: Trần Thị B"
                class="w-full px-3 py-2 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-lg text-sm focus:ring-2 focus:ring-purple-500 focus:border-transparent outline-none transition-all dark:text-white"
              />
            </div>
            <div>
              <label class="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1">Quan hệ với sinh viên</label>
              <select 
                :value="form.parentRelation2"
                @change="form.parentRelation2 = $event.target.value"
                class="w-full px-3 py-2 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-lg text-sm outline-none dark:text-white"
              >
                <option value="">-- Chọn quan hệ --</option>
                <option value="parent">Cha / Mẹ</option>
                <option value="sibling">Anh / Chị / Em</option>
                <option value="friend">Bạn bè</option>
                <option value="other">Khác</option>
              </select>
            </div>
          </div>
        </div>
      </div>

      <!-- Special Needs -->
      <div>
        <label class="block text-sm font-bold text-black dark:text-gray-300 mb-2">Special Accessibility Needs</label>
        <textarea
          :value="form.specialNeeds"
          @input="form.specialNeeds = $event.target.value"
          rows="3"
          placeholder="E.g., wheelchair access, sign language interpreter..."
          class="w-full px-3 py-2 bg-white dark:bg-black border border-gray-300 dark:border-white/20 rounded-lg text-sm focus:ring-2 focus:ring-black dark:focus:ring-white focus:border-transparent outline-none transition-all dark:text-white resize-none"
        ></textarea>
      </div>

      <!-- Confirmation Checkbox -->
      <div class="p-4 rounded-lg bg-blue-50 dark:bg-blue-900/10 border border-blue-100 dark:border-blue-800/30">
        <label class="flex items-start gap-3 cursor-pointer">
          <div class="relative flex items-center mt-0.5">
            <input
              type="checkbox"
              :checked="form.confirmed"
              @change="form.confirmed = $event.target.checked"
              class="peer h-5 w-5 cursor-pointer appearance-none rounded border border-gray-300 transition-all checked:border-black checked:bg-black dark:border-white/20 dark:checked:border-white dark:checked:bg-white"
            />
            <div class="pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 text-white opacity-0 transition-opacity peer-checked:opacity-100 dark:text-gray-900">
              <svg xmlns="http://www.w3.org/2000/svg" class="h-3.5 w-3.5" viewBox="0 0 20 20" fill="currentColor"><path fill-rule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clip-rule="evenodd" /></svg>
            </div>
          </div>
          <div class="flex-1">
            <p class="font-bold text-black dark:text-white text-sm">I confirm my attendance</p>
            <p class="text-xs text-gray-500 mt-1">I understand that this registration is required to receive my certificate.</p>
          </div>
        </label>
      </div>

      <!-- Submit Buttons -->
      <div class="flex gap-4">
        <button
          v-if="editing"
          type="button"
          @click="$emit('cancel')"
          class="px-6 py-3 rounded-lg border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 font-bold hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
        >
          Cancel
        </button>
        <button
          type="submit"
          :disabled="!form.confirmed || loading"
          class="flex-1 px-6 py-3 rounded-lg bg-black dark:bg-white text-white dark:text-black font-bold hover:bg-gray-900 dark:hover:bg-gray-100 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
        >
          <div v-if="loading" class="w-5 h-5 border-2 border-current border-t-transparent rounded-full animate-spin"></div>
          <template v-else>
            <span class="material-symbols-outlined">check_circle</span>
            <span>{{ editing ? 'Update Registration' : 'Confirm Attendance' }}</span>
          </template>
        </button>
      </div>
    </form>
  </div>
</template>

<script setup>
defineProps({
  editing: {
    type: Boolean,
    default: false
  },
  form: {
    type: Object,
    required: true
  },
  loading: {
    type: Boolean,
    default: false
  }
});

defineEmits(['submit', 'cancel']);
</script>
