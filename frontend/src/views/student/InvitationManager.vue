<template>
  <ResponsiveLayout :navigation="navigation" :bottom-navigation="bottomNavigation" :page-title="$t('student.digital_invitations', 'Digital Invitations')">
    <div class="w-full max-w-3xl mx-auto px-4 py-6 space-y-6">
    <!-- Header -->
    <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
      <div>
        <h2 class="text-xl font-bold text-black dark:text-white flex items-center gap-2">
          <span class="text-2xl">🌿</span> {{ $t('student.digital_invitations', 'Digital Invitations') }}
        </h2>
        <p class="text-sm text-gray-500 dark:text-gray-400 mt-0.5">{{ $t('student.invite_desc', 'Invite guests to receive an e-ticket with RSVP') }}</p>
      </div>
      <button @click="showForm = !showForm"
        class="self-start sm:self-auto flex-shrink-0 flex items-center gap-1.5 px-3 py-1.5 sm:px-4 sm:py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs sm:text-sm font-bold transition-all shadow-lg shadow-emerald-500/20">
        <span class="material-symbols-outlined text-sm">add</span>
        {{ $t('student.send_invitation', 'Send Invitation') }}
      </button>
    </div>

    <!-- Send Form -->
    <div v-if="showForm"
      class="bg-white dark:bg-black border border-emerald-200/50 dark:border-emerald-500/20 rounded-2xl p-6 shadow-sm">
      <h3 class="font-bold text-black dark:text-white mb-4 flex items-center gap-2">
        <span class="material-symbols-outlined text-emerald-600">mail</span>
        {{ $t('student.guest_info', 'Guest Information') }}
      </h3>
      <div class="grid sm:grid-cols-2 gap-4 mb-4">
        <div>
          <label class="block text-xs font-semibold text-gray-500 dark:text-gray-400 mb-1">{{ $t('student.guest_name', 'Guest Name *') }}</label>
          <input v-model="form.guestName" type="text" :placeholder="$t('student.guest_name_placeholder', 'e.g. John Doe')"
            class="w-full px-3 py-2 bg-gray-50 dark:bg-white/5 border border-gray-200 dark:border-white/10 rounded-lg text-sm text-black dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500" />
        </div>
        <div>
          <label class="block text-xs font-semibold text-gray-500 dark:text-gray-400 mb-1">{{ $t('student.guest_email', 'Guest Email *') }}</label>
          <input v-model="form.guestEmail" type="email" :placeholder="$t('student.guest_email_placeholder', 'example@gmail.com')"
            class="w-full px-3 py-2 bg-gray-50 dark:bg-white/5 border border-gray-200 dark:border-white/10 rounded-lg text-sm text-black dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500" />
        </div>
      </div>

      <!-- Info Box -->
      <div class="p-4 bg-blue-50 dark:bg-blue-900/10 border border-blue-200/50 dark:border-blue-500/20 rounded-xl mb-4 text-sm text-blue-700 dark:text-blue-300">
        <p class="font-semibold mb-1">📧 {{ $t('student.invite_email_includes', 'The invitation email will include:') }}</p>
        <ul class="space-y-1 text-xs text-blue-600 dark:text-blue-400">
          <li>✅ {{ $t('student.rsvp_button', 'RSVP confirm / decline button') }}</li>
          <li>📍 {{ $t('student.gps_map', 'GPS map to the venue location') }}</li>
          <li>📆 {{ $t('student.calendar_button', 'Add-to-calendar button (.ics)') }}</li>
          <li>📋 {{ $t('student.detailed_schedule', 'Detailed ceremony schedule') }}</li>
        </ul>
      </div>

      <div class="flex gap-3">
        <button @click="showForm = false"
          class="px-4 py-2 border border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-400 rounded-xl text-sm hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors">
          {{ $t('common.cancel', 'Cancel') }}
        </button>
        <button @click="sendInvitation" :disabled="sending || !form.guestName || !form.guestEmail"
          class="flex-1 flex items-center justify-center gap-2 px-4 py-2 bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 disabled:cursor-not-allowed text-white rounded-xl text-sm font-bold transition-all">
          <div v-if="sending" class="w-4 h-4 border-2 border-white/40 border-t-white rounded-full animate-spin"></div>
          <span class="material-symbols-outlined text-sm" v-else>send</span>
          {{ sending ? $t('student.sending', 'Sending...') : $t('student.send_invitation', 'Send Invitation') }}
        </button>
      </div>
    </div>

    <!-- Invitations List -->
    <div class="bg-white dark:bg-black border border-gray-100 dark:border-white/10 rounded-2xl overflow-hidden shadow-sm">
      <div class="px-5 py-4 border-b border-gray-50 dark:border-white/10 flex items-center justify-between">
        <span class="font-semibold text-black dark:text-white text-sm">{{ $t('student.sent_invitations', 'Sent Invitations') }} ({{ invitations.length }})</span>
        <button @click="fetchInvitations" class="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 transition-colors">
          <span class="material-symbols-outlined text-sm">refresh</span>
        </button>
      </div>

      <div v-if="loadingList" class="p-8 text-center">
        <div class="w-8 h-8 border-2 border-gray-200 border-t-emerald-500 rounded-full animate-spin mx-auto"></div>
      </div>

      <div v-else-if="invitations.length === 0" class="p-10 text-center">
        <span class="text-4xl mb-3 block">💌</span>
        <p class="text-gray-500 dark:text-gray-400 text-sm">{{ $t('student.no_invitations', 'No invitations have been sent yet.') }}</p>
        <p class="text-gray-400 dark:text-gray-500 text-xs mt-1">{{ $t('student.click_send_to_start', 'Click "Send Invitation" to get started.') }}</p>
      </div>

      <div v-else class="divide-y divide-gray-100 dark:divide-gray-700/50">
        <div v-for="inv in invitations" :key="inv.id"
          class="flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-5 py-4 hover:bg-gray-50/50 dark:hover:bg-gray-700/30 transition-colors">
          <div class="flex items-center gap-4 min-w-0">
            <div class="w-10 h-10 rounded-full bg-gradient-to-br from-emerald-400 to-teal-500 flex items-center justify-center text-white font-bold text-sm shrink-0">
              {{ inv.guestName?.[0]?.toUpperCase() || '?' }}
            </div>
            <div class="min-w-0">
              <p class="text-black dark:text-white text-sm font-semibold truncate">{{ inv.guestName }}</p>
              <p class="text-gray-500 dark:text-gray-400 text-xs truncate">{{ inv.guestEmail }}</p>
              <p class="text-gray-400 text-xs mt-0.5">{{ $t('student.sent', 'Sent') }} {{ formatDate(inv.sentAt) }}</p>
            </div>
          </div>
          <div class="self-start sm:self-auto sm:shrink-0 sm:pl-14">
            <span :class="[
              'px-2.5 py-1 rounded-full text-xs font-bold inline-block',
              inv.rsvpStatus === 'confirmed' ? 'bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400' :
              inv.rsvpStatus === 'declined' ? 'bg-red-100 dark:bg-red-900/30 text-red-600 dark:text-red-400' :
              'bg-amber-100 dark:bg-amber-900/30 text-amber-700 dark:text-amber-400'
            ]">
              {{ inv.rsvpStatus === 'confirmed' ? '✅ ' + $t('common.confirmed', 'Confirmed') : inv.rsvpStatus === 'declined' ? '❌ ' + $t('common.declined', 'Declined') : '⏳ ' + $t('common.pending', 'Pending') }}
            </span>
          </div>
        </div>
      </div>
    </div>
    </div>
  </ResponsiveLayout>
</template>

<script setup>
import { ref, onMounted, computed } from 'vue';
import { useI18n } from 'vue-i18n';
import api from '@/services/api';
import { useToast } from 'vue-toastification';
import ResponsiveLayout from '@/components/common/ResponsiveLayout.vue';

const { t } = useI18n();

const navigation = computed(() => [
  { path: '/student/dashboard', icon: 'dashboard', label: t('student.nav_dashboard', 'Dashboard') },
  { path: '/student/profile', icon: 'person', label: t('student.nav_profile', 'Profile') },
  { path: '/student/ticket', icon: 'qr_code_2', label: t('student.nav_ticket', 'Digital Ticket') },
  { path: '/student/invitations', icon: 'mail', label: t('student.nav_invitations', 'Invitations') },
  { path: '/student/seat-booking', icon: 'event_seat', label: t('student.nav_seats', 'Seat Booking') },
  { path: '/student/gown-collection', icon: 'checkroom', label: t('student.nav_gown', 'Gown') },
  { path: '/student/booking-confirmation', icon: 'payments', label: t('student.nav_payments', 'Payments') },
  { path: '/student/chat', icon: 'support_agent', label: t('student.nav_chat', 'Support') }
]);

const bottomNavigation = computed(() => [
  { path: '/student/dashboard', icon: 'dashboard', label: t('student.nav_home', 'Home') },
  { path: '/student/ticket', icon: 'qr_code_2', label: t('student.nav_ticket_short', 'Ticket') },
  { path: '/student/seat-booking', icon: 'event_seat', label: t('student.nav_seats_short', 'Seats') },
  { path: '/student/profile', icon: 'person', label: t('student.nav_profile', 'Profile') }
]);

const toast = useToast();

const showForm = ref(false);
const sending = ref(false);
const loadingList = ref(true);
const invitations = ref([]);

const form = ref({ guestName: '', guestEmail: '' });

const fetchInvitations = async () => {
  loadingList.value = true;
  try {
    const res = await api.get('/invitations/mine');
    if (res.data.success) invitations.value = res.data.data.invitations;
  } catch (err) {
    toast.error(t('student.failed_load_invitations', 'Failed to load invitations'));
  } finally {
    loadingList.value = false;
  }
};

const sendInvitation = async () => {
  if (!form.value.guestName.trim() || !form.value.guestEmail.trim()) return;
  sending.value = true;
  try {
    const res = await api.post('/invitations/send', {
      guestName: form.value.guestName.trim(),
      guestEmail: form.value.guestEmail.trim(),
    });
    if (res.data.success) {
      toast.success(t('student.invitation_sent_success', 'Invitation sent successfully!'));
      form.value = { guestName: '', guestEmail: '' };
      showForm.value = false;
      await fetchInvitations();
    }
  } catch (err) {
    toast.error(err.response?.data?.message || t('student.failed_send_invitation', 'Failed to send invitation. Please try again.'));
  } finally {
    sending.value = false;
  }
};

const formatDate = (dateStr) => {
  if (!dateStr) return '';
  return new Date(dateStr).toLocaleString('en-GB', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' });
};

onMounted(() => fetchInvitations());
</script>
