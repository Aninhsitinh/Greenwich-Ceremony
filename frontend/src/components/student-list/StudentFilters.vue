<template>
  <div class="bg-white/60 dark:bg-white/[0.03] backdrop-blur-2xl rounded-[2rem] p-4 md:p-6 shadow-sm border border-gray-200/50 dark:border-white/5">
    <div class="grid grid-cols-1">
      <div class="w-full">
        <div class="relative">
          <div class="absolute inset-y-0 left-0 flex items-center pl-4 pointer-events-none">
            <span class="material-symbols-outlined text-[#003087] dark:text-blue-400">search</span>
          </div>
          <input
            :value="searchQuery"
            @input="$emit('update:searchQuery', $event.target.value)"
            type="text"
            :placeholder="$t('staff.search_students_placeholder', 'Search students by name, ID, or email...')"
            class="w-full pl-12 pr-4 py-4 bg-white/50 dark:bg-black/20 border-2 border-transparent rounded-xl focus:border-[#003087] dark:focus:border-blue-500 focus:bg-white dark:focus:bg-black/40 transition-all text-gray-900 dark:text-white font-medium backdrop-blur-sm"
          />
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
defineProps({
  searchQuery: {
    type: String,
    required: true
  }
});

defineEmits(['update:searchQuery']);
</script>
