<template>
  <div class="bg-white/60 dark:bg-white/[0.03] backdrop-blur-2xl rounded-[2rem] p-4 md:p-6 shadow-sm border border-gray-200/50 dark:border-white/5">
    <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
      <div class="md:col-span-2 lg:col-span-2">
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
      <input
        :value="filterMajor"
        @input="$emit('update:filterMajor', $event.target.value)"
        type="text"
        :placeholder="$t('staff.filter_by_major', 'Filter by major...')"
        class="px-4 py-4 bg-white/50 dark:bg-black/20 border-2 border-transparent rounded-xl focus:border-[#003087] dark:focus:border-blue-500 transition-all text-gray-900 dark:text-white font-medium backdrop-blur-sm"
      />
      <select 
        :value="filterStatus"
        @change="$emit('update:filterStatus', $event.target.value)"
        class="px-4 py-4 bg-white/50 dark:bg-black/20 border-2 border-transparent rounded-xl focus:border-[#003087] dark:focus:border-blue-500 transition-all text-gray-900 dark:text-white font-medium backdrop-blur-sm"
      >
        <option value="">{{ $t('staff.all_status', 'All Status') }}</option>
        <option value="active">{{ $t('staff.active', 'Active') }}</option>
        <option value="inactive">{{ $t('staff.inactive', 'Inactive') }}</option>
      </select>
    </div>
  </div>
</template>

<script setup>
defineProps({
  searchQuery: {
    type: String,
    required: true
  },
  filterMajor: {
    type: String,
    required: true
  },
  filterStatus: {
    type: String,
    required: true
  }
});

defineEmits(['update:searchQuery', 'update:filterMajor', 'update:filterStatus']);
</script>
