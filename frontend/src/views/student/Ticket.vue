<template>
  <div class="min-h-screen bg-gray-50 dark:bg-gray-900 pb-10">
    <!-- Sticky Top Navigation -->
    <div class="sticky top-0 z-40 bg-white/70 dark:bg-gray-800/70 backdrop-blur-2xl border-b border-white/20 px-4 md:px-6 py-3 flex items-center justify-between shadow-xl">
      <div class="absolute inset-0 mesh-gradient opacity-10 -z-10"></div>

      <div class="flex items-center gap-4">
        <button @click="$router.push('/student/dashboard')" class="p-2 -ml-2 rounded-full hover:bg-gray-100 dark:hover:bg-gray-700 text-gray-600 dark:text-gray-300 transition-colors flex items-center justify-center">
           <span class="material-symbols-outlined">arrow_back</span>
        </button>
        <h1 class="text-xl font-black text-gray-900 dark:text-white">{{ $t('nav.ceremony') }}</h1>
      </div>
    </div>

    <div class="w-full max-w-3xl mx-auto px-4 py-6 space-y-6">
      
      <!-- Offline Banner -->
      <div v-if="!isOnline" class="bg-amber-100 dark:bg-amber-900/30 border border-amber-200 dark:border-amber-800 text-amber-800 dark:text-amber-300 px-4 py-3 rounded-xl flex items-center gap-3">
        <span class="material-symbols-outlined">wifi_off</span>
        <span class="font-medium text-sm">You're offline. Displaying cached ticket information.</span>
      </div>

      <!-- Loading State -->
      <div v-if="loading" class="glass-card p-12 text-center border-transparent">
        <div class="spinner spinner-primary mx-auto mb-4"></div>
        <p class="text-gray-500 dark:text-gray-400 font-medium font-lexend">Loading your ticket...</p>
      </div>

      <!-- No Ticket State -->
      <NoTicketState
        v-else-if="!ticket"
        :generating="generating"
        @generate="handleGenerate"
      />

      <!-- Ticket Display -->
      <div v-else class="space-y-8">
        <!-- Ticket Visual Component -->
        <TicketVisual
          ref="ticketVisualComponent"
          :ticket="ticket"
          :user="user"
          :ceremonyYear="ceremonyYear"
          :formattedDate="formattedDate"
          :formattedTime="formattedTime"
          :seatList="seatList"
        />

        <!-- 🌿 Digital Invitation Shortcut -->
        <div class="glass-card p-6 border-transparent bg-gradient-to-br from-emerald-500/5 to-teal-500/5 hover-lift">
          <div class="flex flex-col sm:flex-row items-center justify-between gap-6">
            <div class="flex items-center gap-5">
              <div class="w-14 h-14 rounded-2xl bg-emerald-500/10 flex items-center justify-center shrink-0 border border-emerald-500/20">
                <span class="text-3xl">✉️</span>
              </div>
              <div>
                <h3 class="font-black text-gray-900 dark:text-white text-lg tracking-tight">Send Digital Invitations</h3>
                <p class="text-sm text-gray-500 dark:text-gray-400 font-medium">Invite family members with maps & RSVP</p>
              </div>
            </div>
            <router-link to="/student/invitations"
              class="w-full sm:w-auto px-6 py-3 bg-gray-900 dark:bg-white text-white dark:text-gray-900 rounded-2xl text-sm font-black transition-all shadow-xl active:scale-95 flex items-center justify-center gap-2">
              Manage Guests
              <span class="material-symbols-outlined text-sm">arrow_forward</span>
            </router-link>
          </div>
        </div>

        <!-- Action Buttons -->
        <div class="grid grid-cols-2 gap-4">
          <button 
            @click="deleteTicket"
            class="py-4 rounded-2xl border-2 border-red-100 dark:border-red-900/30 text-red-600 font-black text-sm hover:bg-red-50 dark:hover:bg-red-900/10 transition-all flex items-center justify-center gap-2 active:scale-95"
          >
            <span class="material-symbols-outlined text-lg">cancel</span>
            Cancel Ticket
          </button>
          
          <button 
            @click="handleDownload" 
            class="py-4 rounded-2xl bg-indigo-600 hover:bg-indigo-500 text-white font-black text-sm transition-all shadow-xl shadow-indigo-500/20 flex items-center justify-center gap-2 active:scale-95"
          >
            <div v-if="isDownloading" class="spinner w-4 h-4"></div>
            <template v-else>
              <span class="material-symbols-outlined text-lg">download</span>
              Download Pass
            </template>
          </button>
        </div>

        <!-- Design Studio Panel -->
        <DesignStudio
          v-model:showStudio="showStudio"
          v-model:qrPattern="qrPattern"
          v-model:qrColor="qrColor"
          :customBgImage="customBgImage"
          @removeBgImage="removeBgImage"
          @resetQrStyle="resetQrStyle"
          @bgImageUpload="handleBgImageUpload"
        />

        <!-- Notes -->
        <div class="flex gap-4 p-4 rounded-lg bg-amber-50 dark:bg-amber-900/10 border border-amber-100 dark:border-amber-800/30">
          <span class="material-symbols-outlined text-amber-600 dark:text-amber-400 flex-shrink-0">info</span>
          <div>
            <p class="text-sm font-bold text-amber-800 dark:text-amber-300 mb-1">Important Information</p>
            <ul class="text-xs text-amber-700 dark:text-amber-400 space-y-1 list-disc list-inside">
              <li>Please present this QR code at the entrance for scanning.</li>
              <li>Arrive at least 30 minutes before the ceremony starts.</li>
              <li>Keep a screenshot of this ticket in case of poor internet connection.</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, onUnmounted, watch } from 'vue';
import { useStudentTicket } from '@/composables/student/useStudentTicket';
import NoTicketState from '@/components/ticket/NoTicketState.vue';
import TicketVisual from '@/components/ticket/TicketVisual.vue';
import DesignStudio from '@/components/ticket/DesignStudio.vue';

const {
  user,
  ticket,
  loading,
  generating,
  isDownloading,
  showStudio,
  isOnline,
  customBgImage,
  qrPattern,
  qrColor,
  ceremonyYear,
  formattedDate,
  formattedTime,
  seatList,
  generateTicket,
  downloadTicket,
  deleteTicket,
  handleBgImageUpload,
  removeBgImage,
  resetQrStyle,
  initListeners,
  fetchTicket,
  fetchSettings,
  fetchMyBookings
} = useStudentTicket();

const ticketVisualComponent = ref(null);

const handleGenerate = () => {
  generateTicket();
};

const handleDownload = () => {
  const ticketCardEl = ticketVisualComponent.value?.ticketCard;
  downloadTicket(ticketCardEl);
};

let cleanup = null;

onMounted(() => {
  // Load data immediately on mount to break circular deadlock
  fetchTicket();
  fetchSettings();
  fetchMyBookings();

  watch(ticket, (newTicket) => {
    if (newTicket) {
      setTimeout(() => {
        const qrContainer = ticketVisualComponent.value?.qrCodeContainer;
        if (qrContainer && !cleanup) {
          cleanup = initListeners(qrContainer);
        }
      }, 150);
    }
  }, { immediate: true });
});

onUnmounted(() => {
  if (cleanup) cleanup();
});</script>

<style scoped>
.ticket-premium {
  @apply relative;
}

.mesh-gradient {
  background: radial-gradient(circle at 20% 30%, rgba(99, 102, 241, 0.15) 0%, transparent 40%),
              radial-gradient(circle at 80% 70%, rgba(168, 85, 247, 0.15) 0%, transparent 40%);
}

.dark .mesh-gradient {
  background: radial-gradient(circle at 20% 30%, rgba(99, 102, 241, 0.4) 0%, transparent 50%),
              radial-gradient(circle at 80% 70%, rgba(168, 85, 247, 0.4) 0%, transparent 50%);
}

.animate-shimmer {
  background: linear-gradient(
    90deg,
    rgba(99, 102, 241, 0.2) 25%,
    rgba(168, 85, 247, 0.4) 50%,
    rgba(99, 102, 241, 0.2) 75%
  );
  background-size: 200% 100%;
  animation: shimmer 3s infinite linear;
}

@keyframes shimmer {
  0% { background-position: 200% 0; }
  100% { background-position: -200% 0; }
}

.hover-lift {
  transition: transform 0.3s cubic-bezier(0.34, 1.56, 0.64, 1), box-shadow 0.3s ease;
}
.hover-lift:hover {
  transform: translateY(-4px);
  box-shadow: 0 20px 40px -15px rgba(0, 0, 0, 0.1);
}
</style>
