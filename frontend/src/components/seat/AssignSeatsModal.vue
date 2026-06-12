<template>
  <Transition name="modal">
    <div v-if="showAssignModal" class="fixed inset-0 z-50 flex items-center justify-center p-4" @click.self="$emit('close')">
      <div class="absolute inset-0 bg-black/60 backdrop-blur-md"></div>
      <div class="relative w-full max-w-md bg-white dark:bg-gray-800 rounded-3xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
        <div class="px-6 pt-6 pb-4 border-b border-gray-100 dark:border-gray-700 flex-shrink-0">
          <h3 class="text-xl font-black text-gray-900 dark:text-white">{{ $t('staff.seat_view.assign_seats', 'Assign Seats') }}</h3>
          <p class="text-xs text-gray-500 mt-1">{{ $t('staff.seat_view.select_student_inputs', 'Select student and input seat numbers') }}</p>
        </div>

        <div class="px-6 py-5 overflow-y-auto space-y-6">
          <!-- Search student -->
          <div class="relative">
            <label class="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">{{ $t('staff.search_student', 'Search Student') }}</label>
            <div class="relative">
              <span class="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-lg">search</span>
              <input 
                :value="assignSearch" 
                @input="$emit('update:assignSearch', $event.target.value)" 
                type="text" 
                :placeholder="$t('staff.seat_view.search_placeholder', 'Name, Student ID, or Major...')"
                class="w-full pl-10 pr-4 py-2.5 bg-gray-50 dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-xl text-sm focus:ring-2 focus:ring-indigo-500 outline-none transition-all dark:text-white"
              />
            </div>

            <!-- Search results -->
            <div v-if="assignSearch && filteredStudents.length > 0" class="mt-2 border border-gray-200 dark:border-gray-700 rounded-xl overflow-hidden shadow-lg bg-white dark:bg-gray-800 z-50 absolute left-0 right-0 max-h-60 overflow-y-auto">
              <button v-for="s in filteredStudents.slice(0,8)" :key="s.id"
                @click="$emit('select-student', s)"
                class="w-full text-left px-4 py-3 hover:bg-indigo-50 dark:hover:bg-indigo-900/20 border-b border-gray-100 dark:border-gray-700 last:border-0 transition-colors">
                <p class="font-semibold text-gray-900 dark:text-white text-sm">{{ s.fullName }}</p>
                <p class="text-xs text-gray-500">{{ s.studentId }} · {{ s.major }}</p>
              </button>
            </div>
          </div>

          <!-- Selected student info -->
          <div v-if="assignTarget" class="p-4 rounded-2xl bg-indigo-50 dark:bg-indigo-900/20 border border-indigo-200 dark:border-indigo-800/30">
            <div class="flex items-center gap-3">
              <div class="w-10 h-10 rounded-xl bg-indigo-100 dark:bg-indigo-800 flex items-center justify-center flex-shrink-0">
                <span class="material-symbols-outlined text-indigo-600 text-lg">school</span>
              </div>
              <div>
                <p class="font-black text-gray-900 dark:text-white">{{ assignTarget.fullName }}</p>
                <p class="text-xs text-gray-500">{{ assignTarget.studentId }} · {{ assignTarget.major }}</p>
                <p class="text-xs mt-0.5" :class="assignTarget.isPaid ? 'text-emerald-600 font-semibold' : 'text-amber-600 font-semibold'">
                  {{ assignTarget.isPaid ? $t('staff.seat_view.gown_paid', '✓ Gown Deposit Paid') : $t('staff.seat_view.gown_pending', '⚠ Gown Deposit Pending') }}
                </p>
              </div>
              <button @click="$emit('clear-student')" class="ml-auto p-1 hover:bg-indigo-100 rounded-lg transition-colors">
                <span class="material-symbols-outlined text-indigo-400 text-base">close</span>
              </button>
            </div>
            <!-- Parent info from registration -->
            <div v-if="assignTarget.parentName || assignTarget.parentName2" class="mt-3 pt-3 border-t border-indigo-200 dark:border-indigo-700 space-y-1">
              <p v-if="assignTarget.parentName" class="text-xs text-indigo-700 dark:text-indigo-300">
                <span class="font-bold">P1:</span> {{ assignTarget.parentName }} ({{ assignTarget.parentRelation }})
              </p>
              <p v-if="assignTarget.parentName2" class="text-xs text-indigo-700 dark:text-indigo-300">
                <span class="font-bold">P2:</span> {{ assignTarget.parentName2 }} ({{ assignTarget.parentRelation2 }})
              </p>
            </div>
          </div>

          <!-- Seat inputs -->
          <div v-if="assignTarget" class="space-y-4">
            <div class="flex items-center justify-between">
              <h4 class="text-xs font-bold text-gray-500 uppercase tracking-wider">{{ $t('staff.seat_view.seat_assignments', 'Seat Assignments') }}</h4>
              <button @click="$emit('auto-fill')" class="text-xs font-bold text-indigo-600 hover:text-indigo-700 bg-indigo-50 hover:bg-indigo-100 px-3 py-1.5 rounded-lg flex items-center gap-1.5 transition-colors">
                <span class="material-symbols-outlined text-sm">auto_awesome</span>
                {{ $t('staff.seat_view.auto_fill', 'Auto Fill Empty') }}
              </button>
            </div>
            
            <!-- Student seat -->
            <div>
              <label class="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-1.5">
                <span class="inline-flex items-center gap-1">
                  <span class="w-5 h-5 rounded-full bg-indigo-100 text-indigo-700 text-[10px] font-black inline-flex items-center justify-center">SV</span>
                  {{ $t('staff.seat_view.student_seat', 'Student Seat') }} <span class="text-gray-400 font-normal">(CL-__ or CR-__)</span>
                </span>
              </label>
              <input 
                :value="assignForm.studentSeat" 
                @input="onInput('studentSeat', $event)" 
                type="text" 
                placeholder="e.g., CL-A5, CR-B3"
                class="w-full px-3 py-2.5 border border-indigo-200 dark:border-indigo-700 rounded-xl text-sm bg-white dark:bg-gray-700 dark:text-white focus:ring-2 focus:ring-indigo-500 outline-none font-mono"
              />
            </div>
            <!-- Parent 1 seat -->
            <div>
              <label class="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-1.5">
                <span class="inline-flex items-center gap-1">
                  <span class="w-5 h-5 rounded-full bg-purple-100 text-purple-700 text-[10px] font-black inline-flex items-center justify-center">P1</span>
                  {{ $t('staff.seat_view.parent_seat_1', 'Parent Seat 1') }} <span class="text-gray-400 font-normal">(L1/L2/R1/R2-__)</span>
                </span>
              </label>
              <input 
                :value="assignForm.parent1Seat" 
                @input="onInput('parent1Seat', $event)" 
                type="text" 
                placeholder="e.g., L1-A3, R2-B5"
                class="w-full px-3 py-2.5 border border-purple-200 dark:border-purple-700 rounded-xl text-sm bg-white dark:bg-gray-700 dark:text-white focus:ring-2 focus:ring-purple-500 outline-none font-mono"
              />
            </div>
            <!-- Parent 2 seat -->
            <div>
              <label class="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-1.5">
                <span class="inline-flex items-center gap-1">
                  <span class="w-5 h-5 rounded-full bg-violet-100 text-violet-700 text-[10px] font-black inline-flex items-center justify-center">P2</span>
                  {{ $t('staff.seat_view.parent_seat_2', 'Parent Seat 2') }} <span class="text-gray-400 font-normal">({{ $t('common.optional', 'optional') }})</span>
                </span>
              </label>
              <input 
                :value="assignForm.parent2Seat" 
                @input="onInput('parent2Seat', $event)" 
                type="text" 
                placeholder="e.g., L2-C2, R1-A7"
                class="w-full px-3 py-2.5 border border-violet-200 dark:border-violet-700 rounded-xl text-sm bg-white dark:bg-gray-700 dark:text-white focus:ring-2 focus:ring-violet-500 outline-none font-mono"
              />
            </div>
          </div>
        </div>

        <div class="px-6 pb-6 flex gap-3 flex-shrink-0 border-t border-gray-100 dark:border-gray-700 pt-4">
          <button @click="$emit('close')" class="flex-1 py-2.5 rounded-xl border border-gray-200 dark:border-gray-600 text-gray-700 dark:text-gray-300 font-semibold hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors text-sm">{{ $t('common.cancel', 'Cancel') }}</button>
          <button @click="$emit('submit')" :disabled="!assignTarget || assigningSeats || (!assignForm.studentSeat && !assignForm.parent1Seat && !assignForm.parent2Seat)"
            class="flex-1 py-2.5 rounded-xl bg-indigo-600 text-white font-bold hover:bg-indigo-700 transition-colors text-sm disabled:opacity-40 disabled:cursor-not-allowed flex items-center justify-center gap-2">
            <div v-if="assigningSeats" class="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
            <template v-else><span class="material-symbols-outlined text-base">check</span> {{ $t('staff.seat_view.confirm_assignment', 'Confirm Assignment') }}</template>
          </button>
        </div>
      </div>
    </div>
  </Transition>
</template>

<script setup>
const props = defineProps({
  showAssignModal: {
    type: Boolean,
    required: true
  },
  assignSearch: {
    type: String,
    required: true
  },
  assignTarget: {
    type: Object,
    default: null
  },
  assigningSeats: {
    type: Boolean,
    required: true
  },
  assignForm: {
    type: Object,
    required: true
  },
  filteredStudents: {
    type: Array,
    required: true
  }
});

const emit = defineEmits(['update:assignSearch', 'update:assignForm', 'close', 'select-student', 'clear-student', 'submit', 'auto-fill']);

const onInput = (key, event) => {
  const updatedForm = { ...props.assignForm, [key]: event.target.value.toUpperCase() };
  emit('update:assignForm', updatedForm);
};
</script>

<style scoped>
.modal-enter-active, .modal-leave-active { transition: opacity 0.2s ease; }
.modal-enter-from, .modal-leave-to { opacity: 0; }
</style>
