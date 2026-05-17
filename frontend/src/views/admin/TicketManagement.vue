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
            v-else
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
        <TicketDetailPanel
          v-if="selectedTicket"
          :ticket="selectedTicket"
          @close="selectedTicket = null"
          @download="downloadTicket"
          @invalidate="invalidateTicket"
        />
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
import { useAdminTickets } from '@/composables/admin/useAdminTickets';
import ResponsiveLayout from '@/components/common/ResponsiveLayout.vue';
import TicketDetailPanel from '@/components/admin/TicketDetailPanel.vue';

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

const {
  tickets,
  searchQuery,
  ticketCode,
  verificationResult,
  loading,
  selectedTicket,
  filteredTickets,
  totalTickets,
  verifiedTickets,
  activeTickets,
  invalidTickets,
  selectTicket,
  verifyTicket,
  downloadTicket,
  invalidateTicket
} = useAdminTickets();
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
