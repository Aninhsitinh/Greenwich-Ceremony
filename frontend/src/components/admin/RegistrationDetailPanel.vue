<template>
  <div class="flex flex-col w-full lg:flex-1 h-full overflow-hidden bg-white dark:bg-gray-900 border-l border-gray-100 dark:border-gray-800">
    <!-- Panel Header -->
    <div class="px-6 py-4 border-b border-gray-100 dark:border-gray-800 flex items-center gap-3 flex-shrink-0">
      <button @click="$emit('close')" class="lg:hidden p-2 rounded-xl hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-600 dark:text-gray-400 transition-colors">
        <span class="material-symbols-outlined">arrow_back</span>
      </button>
      <h2 class="font-bold text-gray-900 dark:text-white text-lg flex-1">Registration Detail</h2>
      <button @click="$emit('close')" class="hidden lg:flex p-2 rounded-xl hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-400 transition-colors">
        <span class="material-symbols-outlined">close</span>
      </button>
    </div>

    <!-- Panel Content -->
    <div class="flex-1 overflow-y-auto p-6 space-y-5">
      <!-- Student Profile -->
      <div class="bg-gradient-to-br from-[#003087] to-[#0052CC] rounded-2xl p-5 text-white shadow-navy">
        <div class="flex items-center gap-4 mb-3">
          <div class="w-14 h-14 rounded-2xl bg-white/20 flex items-center justify-center text-white font-black text-xl flex-shrink-0">
            {{ reg.user?.fullName?.charAt(0) || 'S' }}
          </div>
          <div class="min-w-0">
            <h3 class="text-lg font-black truncate">{{ reg.user?.fullName }}</h3>
            <p class="text-white/70 text-sm truncate">{{ reg.user?.studentId }}</p>
            <p class="text-white/70 text-xs truncate">{{ reg.user?.email }}</p>
          </div>
        </div>
        <div class="flex items-center gap-2 mt-1">
          <span :class="[
            'text-xs font-bold px-3 py-1.5 rounded-full',
            reg.registrationStatus === 'confirmed' ? 'bg-emerald-500/20 text-emerald-200 ring-1 ring-emerald-400/40' :
            reg.registrationStatus === 'cancelled' ? 'bg-red-500/20 text-red-200 ring-1 ring-red-400/40' :
            'bg-amber-500/20 text-amber-200 ring-1 ring-amber-400/40'
          ]">
            {{ reg.registrationStatus?.toUpperCase() }}
          </span>
        </div>
      </div>

      <!-- Registration Details -->
      <div class="grid grid-cols-2 gap-3">
        <div class="bg-gray-50 dark:bg-gray-800 rounded-xl p-4">
          <p class="text-xs text-gray-500 dark:text-gray-400 mb-1 uppercase tracking-wide font-semibold">Major</p>
          <p class="font-bold text-gray-900 dark:text-white text-sm truncate">{{ reg.user?.major || 'N/A' }}</p>
        </div>
        <div class="bg-gray-50 dark:bg-gray-800 rounded-xl p-4">
          <p class="text-xs text-gray-500 dark:text-gray-400 mb-1 uppercase tracking-wide font-semibold">Gown Size</p>
          <p class="font-bold text-gray-900 dark:text-white text-sm">{{ reg.gownSize || 'N/A' }}</p>
        </div>
        <div class="bg-gray-50 dark:bg-gray-800 rounded-xl p-4">
          <p class="text-xs text-gray-500 dark:text-gray-400 mb-1 uppercase tracking-wide font-semibold">Guest Count</p>
          <p class="font-bold text-gray-900 dark:text-white text-sm">{{ reg.guestCount ?? 'N/A' }}</p>
        </div>
        <div class="bg-gray-50 dark:bg-gray-800 rounded-xl p-4">
          <p class="text-xs text-gray-500 dark:text-gray-400 mb-1 uppercase tracking-wide font-semibold">Registered On</p>
          <p class="font-bold text-gray-900 dark:text-white text-sm">{{ formatDate(reg.createdAt) }}</p>
        </div>
      </div>

      <!-- Special requirements -->
      <div v-if="reg.specialRequirements" class="bg-amber-50 dark:bg-amber-900/20 rounded-xl p-4 border border-amber-200 dark:border-amber-800">
        <p class="text-xs font-bold text-amber-700 dark:text-amber-400 uppercase tracking-wide mb-1">Special Requirements</p>
        <p class="text-sm text-amber-800 dark:text-amber-300">{{ reg.specialRequirements }}</p>
      </div>

      <!-- Action Buttons -->
      <div v-if="reg.registrationStatus === 'pending'" class="grid grid-cols-2 gap-3">
        <button
          @click="$emit('approve', reg)"
          class="flex items-center justify-center gap-2 py-3 px-4 rounded-xl bg-emerald-600 text-white font-bold text-sm hover:bg-emerald-700 transition-colors shadow-md"
        >
          <span class="material-symbols-outlined text-lg">check_circle</span>
          Approve
        </button>
        <button
          @click="$emit('reject', reg)"
          class="flex items-center justify-center gap-2 py-3 px-4 rounded-xl bg-[#C8102E] text-white font-bold text-sm hover:bg-red-700 transition-colors shadow-md"
        >
          <span class="material-symbols-outlined text-lg">cancel</span>
          Reject
        </button>
      </div>

      <div v-else class="py-3 px-4 rounded-xl text-center text-sm font-semibold"
        :class="reg.registrationStatus === 'confirmed' ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-900/20 dark:text-emerald-400' : 'bg-red-50 text-red-600 dark:bg-red-900/20 dark:text-red-400'">
        Registration is {{ reg.registrationStatus?.toUpperCase() }}
      </div>
    </div>
  </div>
</template>

<script setup>
defineProps({
  reg: {
    type: Object,
    required: true
  }
});

defineEmits(['close', 'approve', 'reject']);

const formatDate = (date) => {
  if (!date) return 'N/A';
  return new Date(date).toLocaleDateString('en-GB', { year: 'numeric', month: 'short', day: 'numeric' });
};
</script>
