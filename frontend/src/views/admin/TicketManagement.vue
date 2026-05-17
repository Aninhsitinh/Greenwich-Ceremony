<template>
  <ResponsiveLayout
    :navigation="navigation"
    :bottom-navigation="bottomNavigation"
    :page-title="$t('admin.ticket_management')"
  >
    <div class="flex h-full overflow-hidden">

      <!-- ═══ LEFT PANEL: Ticket List ═══ -->
      <div
        :class="[
          'flex flex-col h-full overflow-hidden transition-all duration-300',
          selectedTicket ? 'hidden lg:flex lg:w-1/2 xl:w-[55%] border-r border-gray-200 dark:border-gray-700' : 'flex w-full'
        ]"
      >
        <!-- Header -->
        <div class="px-6 pt-6 pb-4 border-b border-gray-100 dark:border-gray-800 bg-white dark:bg-gray-900/20 flex-shrink-0">
          <h1 class="text-2xl font-bold text-gray-900 dark:text-white mb-1">Ticket Management</h1>
          <p class="text-sm text-gray-500 dark:text-gray-400 mb-4">Manage and verify ceremony tickets</p>

          <!-- Stats -->
          <div class="grid grid-cols-4 gap-3 mb-4">
            <div class="bg-gradient-to-br from-[#003087] to-[#0052CC] rounded-xl p-3 text-white">
              <p class="text-xl font-black">{{ totalTickets }}</p>
              <p class="text-[10px] font-semibold text-white/70 uppercase tracking-wide">Total</p>
            </div>
            <div class="bg-emerald-50 dark:bg-emerald-900/20 rounded-xl p-3">
              <p class="text-xl font-black text-emerald-700 dark:text-emerald-400">{{ verifiedTickets }}</p>
              <p class="text-[10px] font-semibold text-emerald-600/70 uppercase tracking-wide">Scanned</p>
            </div>
            <div class="bg-blue-50 dark:bg-blue-900/20 rounded-xl p-3">
              <p class="text-xl font-black text-blue-700 dark:text-blue-400">{{ activeTickets }}</p>
              <p class="text-[10px] font-semibold text-blue-600/70 uppercase tracking-wide">Active</p>
            </div>
            <div class="bg-red-50 dark:bg-red-900/20 rounded-xl p-3">
              <p class="text-xl font-black text-red-700 dark:text-red-400">{{ invalidTickets }}</p>
              <p class="text-[10px] font-semibold text-red-600/70 uppercase tracking-wide">Invalid</p>
            </div>
          </div>

          <!-- Quick Verify Bar -->
          <div class="flex gap-2">
            <div class="relative flex-1">
              <span class="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-[#003087] dark:text-blue-400 text-xl">qr_code_scanner</span>
              <input
                v-model="ticketCode"
                type="text"
                placeholder="Scan or enter ticket code..."
                class="w-full pl-10 pr-4 py-2.5 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#003087]/30 focus:border-[#003087] text-sm dark:text-white transition-all"
                @keyup.enter="verifyTicket"
              />
            </div>
            <button
              @click="verifyTicket"
              class="px-4 py-2.5 bg-[#003087] text-white rounded-xl font-bold text-sm hover:bg-[#0052CC] transition-colors shadow-navy flex items-center gap-1.5"
            >
              <span class="material-symbols-outlined text-lg">search</span>
              Verify
            </button>
          </div>

          <!-- Verification Result -->
          <transition name="fade-scale">
            <div v-if="verificationResult" class="mt-3 p-3 rounded-xl flex items-start gap-3"
              :class="verificationResult.valid ? 'bg-emerald-50 dark:bg-emerald-900/20 border border-emerald-300 dark:border-emerald-700' : 'bg-red-50 dark:bg-red-900/20 border border-red-300 dark:border-red-700'">
              <span class="material-symbols-outlined text-2xl mt-0.5" :class="verificationResult.valid ? 'text-emerald-600' : 'text-red-600'">
                {{ verificationResult.valid ? 'check_circle' : 'cancel' }}
              </span>
              <div>
                <p class="font-bold text-sm" :class="verificationResult.valid ? 'text-emerald-800 dark:text-emerald-300' : 'text-red-800 dark:text-red-300'">
                  {{ verificationResult.valid ? '✓ Valid Ticket' : '✗ Invalid Ticket' }}
                </p>
                <p class="text-xs" :class="verificationResult.valid ? 'text-emerald-600 dark:text-emerald-400' : 'text-red-600 dark:text-red-400'">
                  {{ verificationResult.message }}
                </p>
              </div>
            </div>
          </transition>

          <!-- Search -->
          <div class="relative mt-3">
            <span class="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-xl">search</span>
            <input
              v-model="searchQuery"
              type="text"
              placeholder="Filter tickets..."
              class="w-full pl-10 pr-4 py-2.5 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#003087]/30 text-sm dark:text-white transition-all"
            />
          </div>
        </div>

        <!-- Ticket List -->
        <div class="flex-1 overflow-y-auto divide-y divide-gray-100 dark:divide-gray-800">
          <div v-if="loading" class="p-6 space-y-3">
            <div v-for="i in 6" :key="i" class="h-16 bg-gray-50 dark:bg-gray-800 rounded-xl animate-pulse"></div>
          </div>

          <button
            v-for="ticket in filteredTickets"
            :key="ticket.id"
            @click="selectTicket(ticket)"
            :class="[
              'w-full flex items-center gap-3 px-5 py-3.5 text-left transition-all hover:bg-gray-50 dark:hover:bg-gray-800/60',
              selectedTicket?.id === ticket.id
                ? 'bg-[#003087]/5 dark:bg-blue-900/20 border-l-4 border-[#003087] dark:border-blue-400'
                : 'border-l-4 border-transparent'
            ]"
          >
            <div class="w-10 h-10 rounded-xl bg-gradient-to-br from-[#003087] to-[#0052CC] flex items-center justify-center flex-shrink-0">
              <span class="material-symbols-outlined text-white text-lg">confirmation_number</span>
            </div>
            <div class="flex-1 min-w-0">
              <p class="font-semibold text-gray-900 dark:text-white text-sm truncate">{{ ticket.user?.fullName || 'Unknown' }}</p>
              <p class="text-xs text-gray-500 dark:text-gray-400 font-mono truncate">{{ ticket.ticketNumber }}</p>
            </div>
            <span :class="[
              'text-[10px] font-bold px-2.5 py-1 rounded-full flex-shrink-0',
              ticket.isScanned ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400' :
              ticket.isValid ? 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400' :
              'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400'
            ]">
              {{ ticket.isScanned ? 'Scanned' : ticket.isValid ? 'Active' : 'Invalid' }}
            </span>
          </button>

          <div v-if="filteredTickets.length === 0 && !loading" class="flex flex-col items-center justify-center h-64 text-gray-400">
            <span class="material-symbols-outlined text-6xl mb-3">confirmation_number</span>
            <p class="font-semibold">No tickets found</p>
          </div>
        </div>
      </div>

      <!-- ═══ RIGHT PANEL: Ticket Detail ═══ -->
      <transition name="panel-slide">
        <div v-if="selectedTicket" class="flex flex-col w-full lg:flex-1 h-full overflow-hidden bg-white dark:bg-gray-900">

          <!-- Panel Header -->
          <div class="px-6 py-4 border-b border-gray-100 dark:border-gray-800 flex items-center gap-3 flex-shrink-0">
            <button @click="selectedTicket = null" class="lg:hidden p-2 rounded-xl hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-600 dark:text-gray-400 transition-colors">
              <span class="material-symbols-outlined">arrow_back</span>
            </button>
            <h2 class="font-bold text-gray-900 dark:text-white text-lg flex-1">Ticket Detail</h2>
            <button @click="selectedTicket = null" class="hidden lg:flex p-2 rounded-xl hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-400 transition-colors">
              <span class="material-symbols-outlined">close</span>
            </button>
          </div>

          <!-- Panel Content -->
          <div class="flex-1 overflow-y-auto p-6 space-y-5">

            <!-- Student Profile Bar -->
            <div class="bg-gradient-to-br from-[#003087] to-[#0052CC] rounded-2xl p-5 text-white shadow-navy">
              <div class="flex items-center gap-4">
                <div class="w-14 h-14 rounded-2xl bg-white/20 flex items-center justify-center text-white font-black text-xl">
                  {{ selectedTicket.user?.fullName?.charAt(0) || 'S' }}
                </div>
                <div>
                  <h3 class="text-lg font-black">{{ selectedTicket.user?.fullName || 'Unknown' }}</h3>
                  <p class="text-white/70 text-sm">{{ selectedTicket.user?.studentId }}</p>
                  <p class="text-white/70 text-xs">{{ selectedTicket.user?.email }}</p>
                </div>
              </div>
            </div>

            <!-- QR Code (large) -->
            <div class="flex flex-col items-center bg-gray-50 dark:bg-gray-800 rounded-2xl p-6">
              <p class="text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-widest mb-4">Ticket QR Code</p>
              <div class="bg-white p-4 rounded-2xl shadow-lg">
                <img 
                  v-if="selectedTicket.qrCode"
                  :src="selectedTicket.qrCode" 
                  alt="QR Code" 
                  class="w-48 h-48 object-contain"
                />
                <div v-else class="w-48 h-48 flex items-center justify-center">
                  <span class="material-symbols-outlined text-8xl text-gray-300">qr_code_2</span>
                </div>
              </div>
              <p class="text-xs font-mono text-gray-500 dark:text-gray-400 mt-3 tracking-widest">{{ selectedTicket.ticketNumber }}</p>
            </div>

            <!-- Ticket Info -->
            <div class="grid grid-cols-2 gap-3">
              <div class="bg-gray-50 dark:bg-gray-800 rounded-xl p-4">
                <p class="text-xs text-gray-500 dark:text-gray-400 mb-1 uppercase tracking-wide font-semibold">Seat</p>
                <p class="font-bold text-gray-900 dark:text-white text-sm">{{ selectedTicket.seatNumber || 'Not assigned' }}</p>
              </div>
              <div class="bg-gray-50 dark:bg-gray-800 rounded-xl p-4">
                <p class="text-xs text-gray-500 dark:text-gray-400 mb-1 uppercase tracking-wide font-semibold">Status</p>
                <span :class="[
                  'text-xs font-bold px-2.5 py-1 rounded-full',
                  selectedTicket.isScanned ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400' :
                  selectedTicket.isValid ? 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400' :
                  'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400'
                ]">
                  {{ selectedTicket.isScanned ? 'Scanned' : selectedTicket.isValid ? 'Active' : 'Invalid' }}
                </span>
              </div>
            </div>

            <!-- Actions -->
            <div class="flex flex-col gap-2">
              <button
                @click="downloadTicket(selectedTicket)"
                class="flex items-center justify-center gap-2 py-3 px-4 rounded-xl bg-[#003087] text-white font-bold text-sm hover:bg-[#0052CC] transition-colors shadow-navy"
              >
                <span class="material-symbols-outlined text-lg">download</span>
                Download Ticket
              </button>
              <button
                v-if="selectedTicket.isValid && !selectedTicket.isScanned"
                @click="invalidateTicket(selectedTicket)"
                class="flex items-center justify-center gap-2 py-3 px-4 rounded-xl bg-red-50 dark:bg-red-900/20 text-[#C8102E] dark:text-red-400 font-bold text-sm hover:bg-red-100 dark:hover:bg-red-900/30 transition-colors border border-red-200 dark:border-red-800"
              >
                <span class="material-symbols-outlined text-lg">block</span>
                Invalidate Ticket
              </button>
            </div>
          </div>
        </div>
      </transition>

      <!-- Empty right panel hint -->
      <div v-if="!selectedTicket" class="hidden lg:flex flex-1 items-center justify-center bg-gray-50/50 dark:bg-gray-900/20 border-l border-gray-100 dark:border-gray-800">
        <div class="text-center text-gray-400 dark:text-gray-600">
          <span class="material-symbols-outlined text-6xl mb-3 block">qr_code_2</span>
          <p class="font-semibold text-sm">Select a ticket to view QR code</p>
        </div>
      </div>
    </div>
  </ResponsiveLayout>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue';
import ResponsiveLayout from '@/components/common/ResponsiveLayout.vue';
import Badge from '@/components/common/Badge.vue';
import api from '@/services/api';

const navigation = [
  { path: '/admin', icon: 'dashboard', label: 'Dashboard' },
  { path: '/admin/students', icon: 'group', label: 'Student Management' },
  { path: '/admin/registrations', icon: 'how_to_reg', label: 'Registrations' },
  { path: '/admin/tickets', icon: 'confirmation_number', label: 'Ticket Management' },
  { path: '/admin/seats', icon: 'event_seat', label: 'Seat Management' },
  { path: '/admin/audit-logs', icon: 'policy', label: 'Audit Logs' },
  { path: '/admin/settings', icon: 'settings', label: 'System Settings' }
];

const bottomNavigation = [
  { path: '/admin', icon: 'home', label: 'Home' },
  { path: '/admin/students', icon: 'group', label: 'Students' },
  { path: '/admin/registrations', icon: 'how_to_reg', label: 'Register' },
  { path: '/admin/audit-logs', icon: 'policy', label: 'Audit Logs' },
  { path: '/admin/settings', icon: 'settings', label: 'Settings' }
];

const tickets = ref([]);
const searchQuery = ref('');
const ticketCode = ref('');
const verificationResult = ref(null);
const loading = ref(false);
const selectedTicket = ref(null);

const filteredTickets = computed(() => {
  if (!searchQuery.value) return tickets.value;
  const query = searchQuery.value.toLowerCase();
  return tickets.value.filter(t =>
    t.ticketNumber?.toLowerCase().includes(query) ||
    t.user?.fullName?.toLowerCase().includes(query) ||
    t.user?.studentId?.toLowerCase().includes(query)
  );
});

const totalTickets = computed(() => tickets.value.length);
const verifiedTickets = computed(() => tickets.value.filter(t => t.isScanned).length);
const activeTickets = computed(() => tickets.value.filter(t => t.isValid && !t.isScanned).length);
const invalidTickets = computed(() => tickets.value.filter(t => !t.isValid).length);

const selectTicket = (ticket) => {
  selectedTicket.value = selectedTicket.value?.id === ticket.id ? null : ticket;
};

const fetchTickets = async () => {
  try {
    loading.value = true;
    const response = await api.get('/tickets');
    tickets.value = response.data.data?.tickets || [];
  } catch (error) {
    console.error('Error fetching tickets:', error);
    tickets.value = [];
  } finally {
    loading.value = false;
  }
};

const verifyTicket = async () => {
  if (!ticketCode.value.trim()) return;
  try {
    const response = await api.post('/tickets/scan', { ticketNumber: ticketCode.value });
    verificationResult.value = { valid: true, message: 'Ticket verified successfully!', ticket: response.data.data };
    fetchTickets();
  } catch (error) {
    verificationResult.value = { valid: false, message: error.response?.data?.message || 'Invalid or expired ticket' };
  }
  setTimeout(() => { verificationResult.value = null; ticketCode.value = ''; }, 5000);
};

const downloadTicket = (ticket) => {
  if (ticket.qrCode) {
    const link = document.createElement('a');
    link.href = ticket.qrCode;
    link.download = `ticket-${ticket.ticketNumber}.png`;
    link.click();
  }
};

const invalidateTicket = async (ticket) => {
  if (confirm(`Are you sure you want to invalidate ticket ${ticket.ticketNumber}?`)) {
    try {
      await api.patch(`/tickets/${ticket.id}`, { isValid: false });
      ticket.isValid = false;
      selectedTicket.value = { ...ticket };
    } catch (error) {
      console.error('Error invalidating ticket:', error);
      alert('Failed to invalidate ticket');
    }
  }
};

onMounted(() => { fetchTickets(); });
</script>

<style scoped>
.panel-slide-enter-active { transition: all 0.3s cubic-bezier(0.32, 0.72, 0, 1); }
.panel-slide-leave-active { transition: all 0.2s ease; }
.panel-slide-enter-from { transform: translateX(24px); opacity: 0; }
.panel-slide-leave-to { transform: translateX(24px); opacity: 0; }

.fade-scale-enter-active { transition: all 0.25s ease; }
.fade-scale-leave-active { transition: all 0.2s ease; }
.fade-scale-enter-from { opacity: 0; transform: scale(0.97); }
.fade-scale-leave-to { opacity: 0; transform: scale(0.97); }
</style>
