<template>
  <div class="bg-white dark:bg-gray-800 rounded-2xl p-4 md:p-6 shadow-lg">
    <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
      <div class="md:col-span-2 lg:col-span-2">
        <div class="relative">
          <div class="absolute inset-y-0 left-0 flex items-center pl-4 pointer-events-none">
            <span class="material-symbols-outlined text-emerald-500">search</span>
          </div>
          <input
            :value="searchQuery"
            @input="$emit('update:searchQuery', $event.target.value)"
            type="text"
            :placeholder="$t('staff.search_students_placeholder', 'Search students by name, ID, or email...')"
            class="w-full pl-12 pr-4 py-4 bg-gray-50 dark:bg-gray-700 border-2 border-transparent rounded-xl focus:border-emerald-500 focus:bg-white dark:focus:bg-gray-600 transition-all text-gray-900 dark:text-white font-medium"
          />
        </div>
      </div>
      <input
        :value="filterMajor"
        @input="$emit('update:filterMajor', $event.target.value)"
        type="text"
        :placeholder="$t('staff.filter_by_major', 'Filter by major...')"
        class="px-4 py-4 bg-gray-50 dark:bg-gray-700 border-2 border-transparent rounded-xl focus:border-teal-500 transition-all text-gray-900 dark:text-white font-medium"
      />
      <select 
        :value="filterStatus"
        @change="$emit('update:filterStatus', $event.target.value)"
        class="px-4 py-4 bg-gray-50 dark:bg-gray-700 border-2 border-transparent rounded-xl focus:border-cyan-500 transition-all text-gray-900 dark:text-white font-medium"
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
