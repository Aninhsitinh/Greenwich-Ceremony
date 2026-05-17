<template>
  <div class="bg-white dark:bg-gray-800 rounded-2xl shadow-xl overflow-hidden border border-gray-100 dark:border-gray-700">
    <div class="overflow-x-auto">
      <table class="w-full text-left border-collapse">
        <thead>
          <tr class="bg-gray-50 dark:bg-gray-900/50 border-b border-gray-100 dark:border-gray-700">
            <th class="px-6 py-4 w-12">
              <input 
                type="checkbox" 
                @change="$emit('toggle-select-all', $event)"
                :checked="isAllSelected"
                class="w-5 h-5 rounded border-gray-300 text-emerald-600 focus:ring-emerald-500"
              />
            </th>
            <th class="px-6 py-4 text-xs font-bold text-gray-400 uppercase tracking-widest text-center">Status</th>
            <th class="px-6 py-4 text-xs font-bold text-gray-400 uppercase tracking-widest">Student</th>
            <th class="px-6 py-4 text-xs font-bold text-gray-400 uppercase tracking-widest">Amount</th>
            <th class="px-6 py-4 text-xs font-bold text-gray-400 uppercase tracking-widest">Refund Date</th>
            <th class="px-6 py-4 text-xs font-bold text-gray-400 uppercase tracking-widest text-right">Actions</th>
          </tr>
        </thead>
        <tbody class="divide-y divide-gray-100 dark:divide-gray-700">
          <tr 
            v-for="reg in filteredRefunds" 
            :key="reg.id"
            class="hover:bg-gray-50 dark:hover:bg-gray-700/30 transition-colors"
            :class="{'opacity-50': processingId === reg.id}"
          >
            <td class="px-6 py-4">
              <input 
                v-if="!reg.isDepositRefunded"
                type="checkbox" 
                :checked="selectedIds.includes(reg.id)"
                @change="onCheckboxChange(reg.id, $event)"
                class="w-5 h-5 rounded border-gray-300 text-emerald-600 focus:ring-emerald-500"
              />
            </td>
            <td class="px-6 py-4 text-center">
              <span 
                class="px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest"
                :class="reg.isDepositRefunded ? 'bg-emerald-100 text-emerald-700' : 'bg-orange-100 text-orange-700'"
              >
                {{ reg.isDepositRefunded ? 'Refunded' : 'Pending' }}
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
              <p v-else class="text-gray-400 italic">No deposit found</p>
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
                  class="p-2 text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors"
                  title="View Invoice"
                >
                  <span class="material-symbols-outlined">receipt_long</span>
                </button>
                <button 
                  v-if="!reg.isDepositRefunded"
                  @click="$emit('confirm-refund', reg)"
                  :disabled="processingId === reg.id"
                  class="px-4 py-2 bg-emerald-600 text-white text-xs font-black rounded-lg hover:scale-105 transition-all shadow-md"
                >
                  Confirm
                </button>
                <span v-else class="text-emerald-500 font-black text-xs">COMPLETE</span>
              </div>
            </td>
          </tr>
        </tbody>
      </table>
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
