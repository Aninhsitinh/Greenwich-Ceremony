import { ref, computed, onMounted } from 'vue';
import api from '@/services/api';
import { useToast } from 'vue-toastification';
import { useConfirmDialog } from '@/composables/common/useConfirmDialog';

export function useAdminTickets() {
  const toast = useToast();
  const { confirm } = useConfirmDialog();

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
      toast.error('Failed to fetch tickets list');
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
      toast.success('Ticket verified successfully!');
      fetchTickets();
    } catch (error) {
      verificationResult.value = { valid: false, message: error.response?.data?.message || 'Invalid or expired ticket' };
      toast.error(error.response?.data?.message || 'Invalid ticket');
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
    const confirmed = await confirm({
      title: 'Invalidate Ticket?',
      message: `Are you sure you want to invalidate ticket ${ticket.ticketNumber}?`,
      confirmLabel: 'Invalidate',
      variant: 'danger'
    });
    if (confirmed) {
      try {
        await api.patch(`/tickets/${ticket.id}`, { isValid: false });
        ticket.isValid = false;
        if (selectedTicket.value?.id === ticket.id) {
          selectedTicket.value = { ...ticket };
        }
        toast.success('Ticket invalidated successfully');
      } catch (error) {
        console.error('Error invalidating ticket:', error);
        toast.error('Failed to invalidate ticket');
      }
    }
  };

  onMounted(() => { fetchTickets(); });

  return {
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
    fetchTickets,
    verifyTicket,
    downloadTicket,
    invalidateTicket
  };
}
