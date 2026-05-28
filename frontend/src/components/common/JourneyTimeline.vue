<template>
  <!-- Journey Progress Bar for Students -->
  <div class="w-full bg-white dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700 shadow-sm px-6 py-5">
    <p class="text-xs font-bold text-gray-400 uppercase tracking-widest mb-5">{{ $t('student.payment_view.graduation_journey') }}</p>
    
    <!-- Desktop: Horizontal -->
    <div class="hidden md:flex items-center">
      <template v-for="(step, i) in steps" :key="step.key">
        <!-- Step bubble -->
        <div class="flex flex-col items-center relative group cursor-default" style="min-width: 80px;">
          <div class="w-10 h-10 rounded-full flex items-center justify-center mb-2 transition-all duration-300 shadow-sm"
            :class="{
              'bg-emerald-500 text-white shadow-emerald-200 dark:shadow-emerald-900/30 scale-110': step.status === 'done',
              'bg-indigo-600 text-white shadow-indigo-200 dark:shadow-indigo-900/30 scale-110 ring-4 ring-indigo-100 dark:ring-indigo-900/30': step.status === 'current',
              'bg-amber-400 text-white shadow-amber-200 dark:shadow-amber-900/30': step.status === 'pending',
              'bg-gray-100 dark:bg-gray-700 text-gray-400 dark:text-gray-500': step.status === 'upcoming'
            }">
            <!-- Animated pulse for current -->
            <span v-if="step.status === 'current'" class="absolute inset-0 rounded-full bg-indigo-400 animate-ping opacity-30"></span>
            <span class="material-symbols-outlined text-lg relative z-10">{{ step.icon }}</span>
          </div>
          <p class="text-[10px] font-bold text-center leading-tight max-w-[70px]"
            :class="{
              'text-emerald-600 dark:text-emerald-400': step.status === 'done',
              'text-indigo-700 dark:text-indigo-300': step.status === 'current',
              'text-amber-600 dark:text-amber-400': step.status === 'pending',
              'text-gray-400 dark:text-gray-500': step.status === 'upcoming'
            }">
            {{ step.label }}
          </p>
          <!-- Status chip -->
          <span v-if="step.status === 'current'" class="mt-1.5 text-[9px] font-bold px-2 py-0.5 rounded-full bg-indigo-100 text-indigo-700 dark:bg-indigo-900/40 dark:text-indigo-300 uppercase tracking-wider">Now</span>
          <span v-else-if="step.status === 'pending'" class="mt-1.5 text-[9px] font-bold px-2 py-0.5 rounded-full bg-amber-100 text-amber-700 dark:bg-amber-900/40 dark:text-amber-300 uppercase tracking-wider">{{ $t('student.stats.pending') }}</span>
        </div>
        <!-- Connector line -->
        <div v-if="i < steps.length - 1" class="flex-1 h-1 mx-2 rounded-full transition-all duration-700"
          :class="isConnectorDone(i) ? 'bg-emerald-400' : 'bg-gray-100 dark:bg-gray-700'">
        </div>
      </template>
    </div>

    <!-- Mobile: Vertical compact -->
    <div class="md:hidden space-y-3">
      <div v-for="(step, i) in steps" :key="step.key" class="flex items-center gap-3">
        <div class="w-8 h-8 rounded-full flex-shrink-0 flex items-center justify-center"
          :class="{
            'bg-emerald-500 text-white': step.status === 'done',
            'bg-indigo-600 text-white ring-2 ring-indigo-200 dark:ring-indigo-800': step.status === 'current',
            'bg-amber-400 text-white': step.status === 'pending',
            'bg-gray-100 dark:bg-gray-700 text-gray-400': step.status === 'upcoming'
          }">
          <span class="material-symbols-outlined text-sm">{{ step.icon }}</span>
        </div>
        <div class="flex-1">
          <p class="text-sm font-bold text-gray-900 dark:text-white">{{ step.label }}</p>
          <p class="text-[10px] text-gray-500">{{ step.desc }}</p>
        </div>
        <span v-if="step.status === 'done'" class="text-[10px] text-emerald-600 font-bold">✓ {{ $t('student.stats.done') }}</span>
        <span v-else-if="step.status === 'current'" class="text-[10px] text-indigo-600 font-bold animate-pulse">Now</span>
        <span v-else-if="step.status === 'pending'" class="text-[10px] text-amber-600 font-bold">{{ $t('student.stats.pending') }}</span>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue';
import { useI18n } from 'vue-i18n';

const { t } = useI18n();

const props = defineProps({
  // These booleans describe the student's current state
  isRegistered: { type: Boolean, default: false },
  paymentPending: { type: Boolean, default: false },
  paymentApproved: { type: Boolean, default: false },
  hasTicket: { type: Boolean, default: false },
  isCheckedIn: { type: Boolean, default: false },
});

const steps = computed(() => {
  const getStatus = (index) => {
    if (index === 0) return props.isRegistered ? 'done' : 'current';
    if (index === 1) {
      if (props.paymentApproved) return 'done';
      if (props.paymentPending) return 'pending';
      if (props.isRegistered) return 'current';
      return 'upcoming';
    }
    if (index === 2) {
      if (props.paymentApproved) return 'done';
      if (props.paymentPending) return 'pending';
      return 'upcoming';
    }
    if (index === 3) {
      return props.isCheckedIn ? 'done' : (props.paymentApproved ? 'current' : 'upcoming');
    }
    return 'upcoming';
  };

  return [
    { key: 'register', label: t('student.payment_view.step_registered'), icon: 'edit_document', desc: 'Registration complete', status: getStatus(0) },
    { key: 'pay', label: t('student.payment_view.step_pay'), icon: 'qr_code_2', desc: 'Pay via QR and upload receipt', status: getStatus(1) },
    { key: 'approved', label: t('student.payment_view.step_approved'), icon: 'verified', desc: 'Staff verifies payment', status: getStatus(2) },
    { key: 'attend', label: t('student.payment_view.step_attend'), icon: 'school', desc: 'Check in at the ceremony', status: getStatus(3) },
  ];
});

const isConnectorDone = (i) => {
  const curr = steps.value[i].status;
  return curr === 'done';
};
</script>
