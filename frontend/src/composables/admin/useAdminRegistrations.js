import { ref, computed, onMounted } from 'vue';
import api from '@/services/api';
import { useToast } from 'vue-toastification';
import { useConfirmDialog } from '@/composables/common/useConfirmDialog';

export function useAdminRegistrations() {
  const toast = useToast();
  const { confirm } = useConfirmDialog();

  const registrations = ref([]);
  const searchQuery = ref('');
  const filterStatus = ref('');
  const loading = ref(false);
  const selectedReg = ref(null);
  const selectedIds = ref([]);

  const filteredRegistrations = computed(() => {
    let result = registrations.value;
    if (searchQuery.value) {
      const query = searchQuery.value.toLowerCase();
      result = result.filter(r =>
        r.user?.fullName?.toLowerCase().includes(query) ||
        r.user?.studentId?.toLowerCase().includes(query) ||
        r.user?.email?.toLowerCase().includes(query)
      );
    }
    if (filterStatus.value) {
      result = result.filter(r => r.registrationStatus === filterStatus.value);
    }
    result.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    return result;
  });

  const approvedCount = computed(() => registrations.value.filter(r => r.registrationStatus === 'confirmed').length);
  const pendingCount = computed(() => registrations.value.filter(r => r.registrationStatus === 'pending').length);
  const rejectedCount = computed(() => registrations.value.filter(r => r.registrationStatus === 'cancelled').length);

  const selectReg = (reg) => {
    selectedReg.value = selectedReg.value?.id === reg.id ? null : reg;
  };

  const fetchRegistrations = async () => {
    try {
      loading.value = true;
      const response = await api.get('/registrations');
      registrations.value = response.data.data?.registrations || [];
    } catch (error) {
      console.error('Error fetching registrations:', error);
      toast.error('Failed to fetch registrations list');
      registrations.value = [];
    } finally {
      loading.value = false;
    }
  };

  const approveRegistration = async (registration) => {
    try {
      await api.patch(`/registrations/${registration.id}/status`, { status: 'confirmed' });
      registration.registrationStatus = 'confirmed';
      if (selectedReg.value?.id === registration.id) selectedReg.value = { ...registration };
      toast.success('Registration approved successfully');
    } catch (error) {
      console.error('Error approving registration:', error);
      toast.error('Failed to approve: ' + (error.response?.data?.message || error.message));
    }
  };

  const rejectRegistration = async (registration) => {
    const confirmed = await confirm({
      title: 'Cancel Registration?',
      message: 'Are you sure you want to cancel this registration?',
      confirmLabel: 'Cancel It',
      variant: 'danger'
    });
    if (!confirmed) return;
    try {
      await api.delete(`/registrations/${registration.id}`);
      registration.registrationStatus = 'cancelled';
      if (selectedReg.value?.id === registration.id) selectedReg.value = { ...registration };
      selectedIds.value = selectedIds.value.filter(id => id !== registration.id);
      toast.success('Registration rejected successfully');
    } catch (error) {
      console.error('Error cancelling registration:', error);
      toast.error('Failed to cancel: ' + (error.response?.data?.message || error.message));
    }
  };

  const isAllSelected = computed(() => {
    return filteredRegistrations.value.length > 0 && selectedIds.value.length === filteredRegistrations.value.length;
  });

  const toggleSelectAll = () => {
    if (isAllSelected.value) {
      selectedIds.value = [];
    } else {
      selectedIds.value = filteredRegistrations.value.map(r => r.id);
    }
  };

  const bulkApprove = async () => {
    const selectedPending = registrations.value.filter(r => selectedIds.value.includes(r.id) && r.registrationStatus === 'pending');
    if (selectedPending.length === 0) {
      toast.error('No pending registrations selected to approve.');
      return;
    }
    
    const confirmed = await confirm({
      title: 'Bulk Approve?',
      message: `Are you sure you want to approve ${selectedPending.length} registrations?`,
      confirmLabel: 'Approve All',
      variant: 'info'
    });
    if (!confirmed) return;
    
    try {
      loading.value = true;
      const results = await Promise.allSettled(
        selectedPending.map(reg => api.patch(`/registrations/${reg.id}/status`, { status: 'confirmed' }))
      );
      
      const successCount = results.filter(r => r.status === 'fulfilled').length;
      toast.success(`Approved ${successCount} out of ${selectedPending.length} registrations.`);
      
      selectedIds.value = [];
      await fetchRegistrations();
    } catch (error) {
      console.error('Bulk approve failed:', error);
      toast.error('Bulk approve operation failed');
    } finally {
      loading.value = false;
    }
  };

  const bulkEmail = () => {
    const selectedRegs = registrations.value.filter(r => selectedIds.value.includes(r.id));
    const emails = selectedRegs.map(r => r.user?.email).filter(Boolean);
    if (emails.length === 0) {
      toast.error('No emails found for selected students.');
      return;
    }
    const mailtoLink = `mailto:?bcc=${emails.join(',')}&subject=Registration Update from Greenwich Ceremony`;
    window.location.href = mailtoLink;
  };

  const bulkExport = () => {
    const selectedRegs = registrations.value.filter(r => selectedIds.value.includes(r.id));
    if (selectedRegs.length === 0) return;
    
    const headers = ['Student ID', 'Full Name', 'Email', 'Major', 'Gown Size', 'Guest Count', 'Status', 'Registered At'];
    const csvContent = [
      headers.join(','),
      ...selectedRegs.map(r => [
        `"${r.user?.studentId || ''}"`,
        `"${r.user?.fullName || ''}"`,
        `"${r.user?.email || ''}"`,
        `"${r.user?.major || ''}"`,
        `"${r.gownSize || ''}"`,
        `"${r.guestCount || 0}"`,
        `"${r.registrationStatus || ''}"`,
        `"${new Date(r.createdAt).toISOString()}"`
      ].join(','))
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', 'registrations_export.csv');
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  onMounted(() => {
    fetchRegistrations();
  });

  return {
    registrations,
    searchQuery,
    filterStatus,
    loading,
    selectedReg,
    selectedIds,
    filteredRegistrations,
    approvedCount,
    pendingCount,
    rejectedCount,
    selectReg,
    fetchRegistrations,
    approveRegistration,
    rejectRegistration,
    isAllSelected,
    toggleSelectAll,
    bulkApprove,
    bulkEmail,
    bulkExport
  };
}
