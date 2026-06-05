<template>
  <div class="bg-white/60 dark:bg-white/[0.03] backdrop-blur-2xl rounded-[2rem] p-4 md:p-6 shadow-sm border border-gray-200/50 dark:border-white/5">
    <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
      <div class="relative">
        <div class="absolute inset-y-0 left-0 flex items-center pl-4 pointer-events-none">
          <span class="material-symbols-outlined text-[#003087] dark:text-blue-400">search</span>
        </div>
        <input
          :value="searchQuery"
          @input="$emit('update:searchQuery', $event.target.value)"
          type="text"
          :placeholder="$t('staff.search_student_id_name', 'Search student ID or name...')"
          class="w-full pl-12 pr-4 py-3 bg-white/50 dark:bg-black/20 border-2 border-transparent rounded-xl focus:border-[#003087] dark:focus:border-blue-500 focus:bg-white dark:focus:bg-black/40 transition-all text-gray-900 dark:text-white backdrop-blur-sm"
        />
      </div>
      <div>
        <select 
          :value="filterStatus"
          @change="$emit('update:filterStatus', $event.target.value)"
          class="w-full px-4 py-3 bg-white/50 dark:bg-black/20 border-2 border-transparent rounded-xl focus:border-[#003087] dark:focus:border-blue-500 transition-all text-gray-900 dark:text-white backdrop-blur-sm"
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
          class="px-4 py-3 bg-gradient-to-r from-[#003087] to-[#0052CC] text-white rounded-xl font-bold text-sm shadow-[0_4px_10px_rgba(0,48,135,0.3)] hover:shadow-[0_8px_20px_rgba(0,48,135,0.4)] transition-all flex items-center gap-2 disabled:opacity-50 whitespace-nowrap"
        >
          <span v-if="importingPayments" class="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></span>
          <span class="material-symbols-outlined text-lg" v-else>upload_file</span>
          {{ $t('staff.import_payments', 'Import Payments') }}
        </button>
        <button 
          @click="$emit('bulk-refund')"
          :disabled="selectedIds.length === 0 || processing"
          class="flex-1 py-3 bg-gradient-to-r from-emerald-600 to-teal-600 text-white rounded-xl font-bold shadow-lg hover:shadow-emerald-500/30 disabled:opacity-50 transition-all flex items-center justify-center gap-2"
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
