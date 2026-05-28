<template>
  <div class="bg-white dark:bg-gray-800 rounded-2xl p-4 md:p-6 shadow-lg border border-gray-100 dark:border-gray-700">
    <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
      <div class="relative">
        <div class="absolute inset-y-0 left-0 flex items-center pl-4 pointer-events-none">
          <span class="material-symbols-outlined text-emerald-500">search</span>
        </div>
        <input
          :value="searchQuery"
          @input="$emit('update:searchQuery', $event.target.value)"
          type="text"
          :placeholder="$t('staff.search_student_id_name', 'Search student ID or name...')"
          class="w-full pl-12 pr-4 py-3 bg-gray-50 dark:bg-gray-700 border-2 border-transparent rounded-xl focus:border-emerald-500 focus:bg-white transition-all text-gray-900 dark:text-white"
        />
      </div>
      <div>
        <select 
          :value="filterStatus"
          @change="$emit('update:filterStatus', $event.target.value)"
          class="w-full px-4 py-3 bg-gray-50 dark:bg-gray-700 border-2 border-transparent rounded-xl focus:border-emerald-500 transition-all text-gray-900 dark:text-white"
        >
          <option value="all">{{ $t('common.all_status', 'All Status') }}</option>
          <option value="pending">{{ $t('staff.pending_refund', 'Pending Refund') }}</option>
          <option value="refunded">{{ $t('staff.refunded', 'Refunded') }}</option>
        </select>
      </div>
      <div class="flex items-center gap-4">
        <input type="file" ref="paymentImportInput" class="hidden" accept=".xlsx, .xls" @change="onFileChange">
        <button 
          @click="paymentImportInput.click()"
          :disabled="importingPayments"
          class="px-4 py-3 bg-indigo-600 text-white rounded-xl font-bold text-sm shadow-lg hover:shadow-indigo-500/30 transition-all flex items-center gap-2 disabled:opacity-50 whitespace-nowrap"
        >
          <span v-if="importingPayments" class="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></span>
          <span class="material-symbols-outlined text-lg" v-else>upload_file</span>
          {{ $t('staff.import_payments', 'Import Payments') }}
        </button>
        <button 
          @click="$emit('bulk-refund')"
          :disabled="selectedIds.length === 0 || processing"
          class="flex-1 py-3 bg-emerald-600 text-white rounded-xl font-bold shadow-lg hover:shadow-emerald-500/30 disabled:opacity-50 transition-all flex items-center justify-center gap-2"
        >
          <span class="material-symbols-outlined">payments</span>
          {{ $t('staff.bulk_refund', 'Bulk Refund') }} ({{ selectedIds.length }})
        </button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue';

defineProps({
  searchQuery: {
    type: String,
    required: true
  },
  filterStatus: {
    type: String,
    required: true
  },
  importingPayments: {
    type: Boolean,
    required: true
  },
  selectedIds: {
    type: Array,
    required: true
  },
  processing: {
    type: Boolean,
    required: true
  }
});

const emit = defineEmits(['update:searchQuery', 'update:filterStatus', 'import-payment', 'bulk-refund']);

const paymentImportInput = ref(null);

const onFileChange = (e) => {
  emit('import-payment', e);
};
</script>
