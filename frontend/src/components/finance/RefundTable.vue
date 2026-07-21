<template>
  <div class="bg-white/60 dark:bg-white/[0.03] backdrop-blur-2xl rounded-[2.5rem] shadow-sm overflow-hidden border border-gray-200/50 dark:border-white/5">
    
    <!-- Desktop Table (hidden on mobile) -->
    <div class="hidden md:block overflow-x-auto">
      <table class="w-full text-left border-collapse">
        <thead>
          <tr class="bg-white/40 dark:bg-white/5 border-b border-gray-200/50 dark:border-white/5 backdrop-blur-sm">
            <th class="px-6 py-4 w-12">
              <input 
                type="checkbox" 
                @change="$emit('toggle-select-all', $event)"
                :checked="isAllSelected"
                class="w-5 h-5 rounded border-gray-300 text-[#003087] focus:ring-[#003087]"
              />
            </th>
            <th class="px-6 py-4 text-xs font-bold text-gray-400 uppercase tracking-widest text-center">{{ $t('common.status', 'Status') }}</th>
            <th class="px-6 py-4 text-xs font-bold text-gray-400 uppercase tracking-widest">{{ $t('staff.student', 'Student') }}</th>
            <th class="px-6 py-4 text-xs font-bold text-gray-400 uppercase tracking-widest">{{ $t('staff.amount', 'Amount') }}</th>
            <th class="px-6 py-4 text-xs font-bold text-gray-400 uppercase tracking-widest">{{ $t('staff.refund_date', 'Refund Date') }}</th>
            <th class="px-6 py-4 text-xs font-bold text-gray-400 uppercase tracking-widest text-right">{{ $t('common.actions', 'Actions') }}</th>
          </tr>
        </thead>
        <tbody class="divide-y divide-gray-100 dark:divide-gray-700">
          <tr 
            v-for="reg in filteredRefunds" 
            :key="reg.id"
            class="hover:bg-white/50 dark:hover:bg-white/5 transition-colors"
            :class="{'opacity-50': processingId === reg.id}"
          >
            <td class="px-6 py-4">
              <input 
                v-if="!reg.isDepositRefunded && reg.refundableAmount > 0"
                type="checkbox" 
                :checked="selectedIds.includes(reg.id)"
                @change="onCheckboxChange(reg.id, $event)"
                class="w-5 h-5 rounded border-gray-300 text-[#003087] focus:ring-[#003087]"
              />
            </td>
            <td class="px-6 py-4 text-center">
              <span 
                class="px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest"
                :class="reg.isDepositRefunded ? 'bg-emerald-100 text-emerald-700' : 'bg-orange-100 text-orange-700'"
              >
                {{ reg.isDepositRefunded ? $t('staff.refunded', 'Refunded') : $t('staff.pending', 'Pending') }}
              </span>
            </td>
            <td class="px-6 py-4">
              <div>
                <p class="font-bold text-gray-900 dark:text-white">{{ reg.user?.fullName }}</p>
                <p class="text-xs text-gray-500 font-mono">{{ reg.user?.studentId }}</p>
              </div>
            </td>
            <td class="px-6 py-4">
              <p class="font-black text-gray-900 dark:text-white" v-if="reg.isDepositRefunded">
                {{ formatCurrency(reg.refundAmount) }}
              </p>
              <p v-else-if="reg.refundableAmount > 0" class="font-black text-blue-600 dark:text-blue-400">
                {{ formatCurrency(reg.refundableAmount) }}
              </p>
              <p v-else class="text-gray-400 italic">{{ $t('staff.no_deposit_found', 'No deposit found') }}</p>
            </td>
            <td class="px-6 py-4">
              <p v-if="reg.refundDate" class="text-xs text-gray-600 dark:text-gray-400">
                {{ formatDate(reg.refundDate) }}
              </p>
              <p v-else class="text-[10px] text-gray-400">N/A</p>
            </td>
            <td class="px-6 py-4 text-right">
              <div class="flex items-center justify-end gap-2">
                <button 
                  @click="$emit('view-invoice', reg)"
                  class="p-2 text-[#003087] hover:bg-blue-50 dark:hover:bg-blue-900/20 rounded-lg transition-colors"
                  :title="$t('staff.view_invoice', 'View Invoice')"
                >
                  <span class="material-symbols-outlined">receipt_long</span>
                </button>
                <button 
                  v-if="!reg.isDepositRefunded && reg.refundableAmount > 0"
                  @click="$emit('confirm-refund', reg)"
                  :disabled="processingId === reg.id"
                  class="px-4 py-2 bg-emerald-600 text-white text-xs font-black rounded-lg hover:scale-105 transition-all shadow-md"
                >
                  {{ $t('common.confirm', 'Confirm') }}
                </button>
                <span v-else-if="reg.isDepositRefunded" class="text-emerald-500 font-black text-xs">{{ $t('staff.complete', 'COMPLETE') }}</span>
              </div>
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <!-- Mobile Card Layout (hidden on desktop) -->
    <div class="md:hidden">
      <!-- Mobile Select All Header -->
      <div class="flex items-center justify-between px-4 py-3 bg-white/40 dark:bg-white/5 backdrop-blur-sm border-b border-gray-200/50 dark:border-white/5">
        <div class="flex items-center gap-3">
          <input 
            type="checkbox" 
            @change="$emit('toggle-select-all', $event)"
            :checked="isAllSelected"
            class="w-5 h-5 rounded border-gray-300 text-[#003087] focus:ring-[#003087]"
          />
          <span class="text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-widest">{{ $t('staff.select_all', 'Select All') }}</span>
        </div>
        <span class="text-xs font-black text-gray-400 dark:text-gray-500">{{ filteredRefunds.length }} {{ $t('staff.records', 'records') }}</span>
      </div>

      <!-- Mobile Cards -->
      <div class="divide-y divide-gray-100 dark:divide-gray-700">
        <div 
          v-for="reg in filteredRefunds" 
          :key="reg.id"
          class="p-4 transition-colors active:bg-white/50 dark:active:bg-white/5 hover:bg-white/50 dark:hover:bg-white/5"
          :class="{'opacity-50': processingId === reg.id}"
        >
          <!-- Row 1: Checkbox + Student Info + Status Badge -->
          <div class="flex items-start gap-3 mb-3">
            <input 
              v-if="!reg.isDepositRefunded && reg.refundableAmount > 0"
              type="checkbox" 
              :checked="selectedIds.includes(reg.id)"
              @change="onCheckboxChange(reg.id, $event)"
              class="w-5 h-5 rounded border-gray-300 text-[#003087] focus:ring-[#003087] mt-0.5 flex-shrink-0"
            />
            <div v-else class="w-5 flex-shrink-0"></div>

            <div class="flex-1 min-w-0">
              <p class="font-bold text-gray-900 dark:text-white text-sm truncate">{{ reg.user?.fullName }}</p>
              <p class="text-xs text-gray-500 font-mono">{{ reg.user?.studentId }}</p>
            </div>

            <span 
              class="px-2.5 py-1 rounded-full text-[10px] font-black uppercase tracking-widest flex-shrink-0"
              :class="reg.isDepositRefunded ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400' : 'bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-400'"
            >
              {{ reg.isDepositRefunded ? $t('staff.refunded', 'Refunded') : $t('staff.pending', 'Pending') }}
            </span>
          </div>

          <!-- Row 2: Amount + Date -->
          <div class="flex items-center justify-between ml-8 mb-3">
            <div>
              <p class="text-[10px] font-bold text-gray-400 dark:text-gray-500 uppercase tracking-widest mb-0.5">{{ $t('staff.amount', 'Amount') }}</p>
              <p class="font-black text-sm text-gray-900 dark:text-white" v-if="reg.isDepositRefunded">
                {{ formatCurrency(reg.refundAmount) }}
              </p>
              <p v-else-if="reg.refundableAmount > 0" class="font-black text-sm text-blue-600 dark:text-blue-400">
                {{ formatCurrency(reg.refundableAmount) }}
              </p>
              <p v-else class="text-xs text-gray-400 italic">{{ $t('staff.no_deposit', 'No deposit') }}</p>
            </div>
            <div class="text-right">
              <p class="text-[10px] font-bold text-gray-400 dark:text-gray-500 uppercase tracking-widest mb-0.5">{{ $t('common.date', 'Date') }}</p>
              <p v-if="reg.refundDate" class="text-xs text-gray-600 dark:text-gray-400">
                {{ formatDate(reg.refundDate) }}
              </p>
              <p v-else class="text-xs text-gray-400">N/A</p>
            </div>
          </div>

          <!-- Row 3: Actions -->
          <div class="flex items-center justify-end gap-2 ml-8">
            <button 
              @click="$emit('view-invoice', reg)"
              class="flex items-center gap-1.5 px-3 py-1.5 text-[#003087] dark:text-blue-400 bg-blue-50 dark:bg-blue-900/20 rounded-lg text-xs font-bold transition-colors active:bg-blue-100"
            >
              <span class="material-symbols-outlined text-base">receipt_long</span>
              {{ $t('staff.invoice', 'Invoice') }}
            </button>
            <button 
              v-if="!reg.isDepositRefunded && reg.refundableAmount > 0"
              @click="$emit('confirm-refund', reg)"
              :disabled="processingId === reg.id"
              class="flex items-center gap-1.5 px-4 py-1.5 bg-emerald-600 text-white text-xs font-black rounded-lg active:scale-95 transition-all shadow-md"
            >
              <span class="material-symbols-outlined text-base">check_circle</span>
              {{ $t('common.confirm', 'Confirm') }}
            </button>
            <span v-else-if="reg.isDepositRefunded" class="flex items-center gap-1 text-emerald-500 font-black text-xs">
              <span class="material-symbols-outlined text-base">verified</span>
              {{ $t('staff.complete', 'COMPLETE') }}
            </span>
          </div>
        </div>
      </div>
    </div>

    <!-- Empty State -->
    <div v-if="filteredRefunds.length === 0" class="text-center py-16">
      <span class="material-symbols-outlined text-6xl text-gray-300 dark:text-gray-600 mb-3">receipt_long</span>
      <p class="text-gray-500 dark:text-gray-400 font-medium">{{ $t('staff.no_refund_records_found', 'No refund records found') }}</p>
    </div>
  </div>
</template>

<script setup>
const props = defineProps({
  filteredRefunds: {
    type: Array,
    required: true
  },
  selectedIds: {
    type: Array,
    required: true
  },
  isAllSelected: {
    type: Boolean,
    required: true
  },
  processingId: {
    type: String,
    default: null
  },
  formatCurrency: {
    type: Function,
    required: true
  },
  formatDate: {
    type: Function,
    required: true
  }
});

const emit = defineEmits(['update:selectedIds', 'toggle-select-all', 'view-invoice', 'confirm-refund']);

const onCheckboxChange = (id, event) => {
  let updatedList = [...props.selectedIds];
  if (event.target.checked) {
    updatedList.push(id);
  } else {
    updatedList = updatedList.filter(item => item !== id);
  }
  emit('update:selectedIds', updatedList);
};
</script>
