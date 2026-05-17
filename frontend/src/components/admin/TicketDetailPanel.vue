<template>
  <div class="flex flex-col w-full lg:flex-1 h-full overflow-hidden bg-white dark:bg-gray-900 border-l border-gray-100 dark:border-gray-800">

    <!-- Panel Header -->
    <div class="px-6 py-4 border-b border-gray-100 dark:border-gray-800 flex items-center gap-3 flex-shrink-0">
      <button @click="$emit('close')" class="lg:hidden p-2 rounded-xl hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-600 dark:text-gray-400 transition-colors">
        <span class="material-symbols-outlined">arrow_back</span>
      </button>
      <h2 class="font-bold text-gray-900 dark:text-white text-lg flex-1">Ticket Detail</h2>
      <button @click="$emit('close')" class="hidden lg:flex p-2 rounded-xl hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-400 transition-colors">
        <span class="material-symbols-outlined">close</span>
      </button>
    </div>

    <!-- Panel Content -->
    <div class="flex-1 overflow-y-auto p-6 space-y-5">

      <!-- Student Profile Bar -->
      <div class="bg-gradient-to-br from-[#003087] to-[#0052CC] rounded-2xl p-5 text-white shadow-navy">
        <div class="flex items-center gap-4">
          <div class="w-14 h-14 rounded-2xl bg-white/20 flex items-center justify-center text-white font-black text-xl flex-shrink-0">
            {{ ticket.user?.fullName?.charAt(0) || 'S' }}
          </div>
          <div class="min-w-0">
            <h3 class="text-lg font-black truncate">{{ ticket.user?.fullName || 'Unknown' }}</h3>
            <p class="text-white/70 text-sm truncate">{{ ticket.user?.studentId }}</p>
            <p class="text-white/70 text-xs truncate">{{ ticket.user?.email }}</p>
          </div>
        </div>
      </div>

      <!-- QR Code (large) -->
      <div class="flex flex-col items-center bg-gray-50 dark:bg-gray-800 rounded-2xl p-6">
        <p class="text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-widest mb-4">Ticket QR Code</p>
        <div class="bg-white p-4 rounded-2xl shadow-lg">
          <img 
            v-if="ticket.qrCode"
            :src="ticket.qrCode" 
            alt="QR Code" 
            class="w-48 h-48 object-contain"
          />
          <div v-else class="w-48 h-48 flex items-center justify-center">
            <span class="material-symbols-outlined text-8xl text-gray-300">qr_code_2</span>
          </div>
        </div>
        <p class="text-xs font-mono text-gray-500 dark:text-gray-400 mt-3 tracking-widest">{{ ticket.ticketNumber }}</p>
      </div>

      <!-- Ticket Info -->
      <div class="grid grid-cols-2 gap-3">
        <div class="bg-gray-50 dark:bg-gray-800 rounded-xl p-4">
          <p class="text-xs text-gray-500 dark:text-gray-400 mb-1 uppercase tracking-wide font-semibold">Seat</p>
          <p class="font-bold text-gray-900 dark:text-white text-sm truncate">{{ ticket.seatNumber || 'Not assigned' }}</p>
        </div>
        <div class="bg-gray-50 dark:bg-gray-800 rounded-xl p-4">
          <p class="text-xs text-gray-500 dark:text-gray-400 mb-1 uppercase tracking-wide font-semibold">Status</p>
          <span :class="[
            'text-xs font-bold px-2.5 py-1 rounded-full inline-block',
            ticket.isScanned ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400' :
            ticket.isValid ? 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400' :
            'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400'
          ]">
            {{ ticket.isScanned ? 'Scanned' : ticket.isValid ? 'Active' : 'Invalid' }}
          </span>
        </div>
      </div>

      <!-- Actions -->
      <div class="flex flex-col gap-2">
        <button
          @click="$emit('download', ticket)"
          class="flex items-center justify-center gap-2 py-3 px-4 rounded-xl bg-[#003087] text-white font-bold text-sm hover:bg-[#0052CC] transition-colors shadow-navy"
        >
          <span class="material-symbols-outlined text-lg">download</span>
          Download Ticket
        </button>
        <button
          v-if="ticket.isValid && !ticket.isScanned"
          @click="$emit('invalidate', ticket)"
          class="flex items-center justify-center gap-2 py-3 px-4 rounded-xl bg-red-50 dark:bg-red-900/20 text-[#C8102E] dark:text-red-400 font-bold text-sm hover:bg-red-100 dark:hover:bg-red-900/30 transition-colors border border-red-200 dark:border-red-800"
        >
          <span class="material-symbols-outlined text-lg">block</span>
          Invalidate Ticket
        </button>
      </div>
    </div>
  </div>
</template>

<script setup>
defineProps({
  ticket: {
    type: Object,
    required: true
  }
});

defineEmits(['close', 'download', 'invalidate']);
</script>
