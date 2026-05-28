import { ref, computed } from 'vue';
import { useI18n } from 'vue-i18n';
import api from '@/services/api';
import { useToast } from 'vue-toastification';
import { useConfirmDialog } from '@/composables/common/useConfirmDialog';

export function useStaffFinance() {
  const { t } = useI18n();
  const toast = useToast();
  const { confirm } = useConfirmDialog();

  const refundData = ref([]);
  const loading = ref(true);
  const processing = ref(false);
  const importingPayments = ref(false);
  const paymentImportInput = ref(null);
  const processingId = ref(null);
  const searchQuery = ref('');
  const filterStatus = ref('all');
  const selectedIds = ref([]);
  const showInvoiceModal = ref(false);
  const selectedRegForInvoice = ref(null);
  const pendingPaymentsCount = ref(0);
  const newSubmissionsAlert = ref(false);
  const confettiRef = ref(null);
  const showReceiptLightbox = ref(false);
  const lightboxImageUrl = ref('');
  const approvingPaymentId = ref(null);

  // Navigation
  const navigation = [
    { path: '/staff', icon: 'dashboard', label: t('staff.nav_dashboard') },
    { path: '/staff/analytics', icon: 'analytics', label: t('staff.nav_analytics') },
    { path: '/staff/qr-scanner', icon: 'qr_code_scanner', label: t('staff.nav_qr') },
    { path: '/staff/gown-collection', icon: 'checkroom', label: t('staff.nav_gown') },
    { path: '/staff/logistics', icon: 'inventory_2', label: t('staff.nav_logistics', 'Logistics') },
    { path: '/staff/finance', icon: 'payments', label: t('staff.nav_refunds', 'Refunds') },
    { path: '/staff/seat-management', icon: 'event_seat', label: t('staff.nav_seat') },
    { path: '/staff/student-list', icon: 'group', label: t('staff.nav_students') },
    { path: '/staff/monitor', icon: 'monitor_heart', label: t('staff.nav_monitor') },
    { path: '/staff/settings', icon: 'settings', label: t('staff.nav_settings') },
    { path: '/staff/chat', icon: 'support_agent', label: t('staff.nav_chat') }
  ];
  const bottomNavigation = [
    { path: '/staff', icon: 'home', label: t('staff.nav_home') },
    { path: '/staff/qr-scanner', icon: 'qr_code_scanner', label: t('staff.nav_scan') },
    { path: '/staff/gown-collection', icon: 'checkroom', label: t('staff.nav_gown') },
    { path: '/staff/logistics', icon: 'inventory_2', label: t('staff.nav_logistics', 'Logistics') },
    { path: '/staff/finance', icon: 'payments', label: t('staff.nav_refunds', 'Refunds') },
    { path: '/staff/student-list', icon: 'group', label: t('staff.nav_students') }
  ];

  const refundedCount = computed(() => refundData.value.filter(r => r.isDepositRefunded).length);
  const pendingCount = computed(() => refundData.value.filter(r => !r.isDepositRefunded).length);

  const filteredRefunds = computed(() => {
    let filtered = refundData.value;
    
    if (searchQuery.value) {
      const q = searchQuery.value.toLowerCase();
      filtered = filtered.filter(r => 
        r.user?.fullName?.toLowerCase().includes(q) || 
        r.user?.studentId?.toLowerCase().includes(q)
      );
    }
    
    if (filterStatus.value === 'pending') {
      filtered = filtered.filter(r => !r.isDepositRefunded);
    } else if (filterStatus.value === 'refunded') {
      filtered = filtered.filter(r => r.isDepositRefunded);
    }
    
    return filtered;
  });

  const isAllSelected = computed(() => {
    const pendingIds = filteredRefunds.value.filter(r => !r.isDepositRefunded).map(r => r.id);
    return pendingIds.length > 0 && pendingIds.every(id => selectedIds.value.includes(id));
  });

  const toggleSelectAll = (event) => {
    const pendingIds = filteredRefunds.value.filter(r => !r.isDepositRefunded).map(r => r.id);
    if (event.target.checked) {
      selectedIds.value = [...new Set([...selectedIds.value, ...pendingIds])];
    } else {
      selectedIds.value = selectedIds.value.filter(id => !pendingIds.includes(id));
    }
  };

  const loadRefundData = async (silent = false) => {
    if (!silent) loading.value = true;
    try {
      const response = await api.get('/finance/refunds');
      if (response.data.success) {
        const newData = response.data.data;
        
        // Count pending payments across all students
        const newPendingCount = newData.reduce((total, reg) => {
          return total + (reg.user.payments?.filter(p => p.status === 'pending').length || 0);
        }, 0);

        // If new pending payments appeared, alert staff
        if (silent && newPendingCount > pendingPaymentsCount.value) {
          const added = newPendingCount - pendingPaymentsCount.value;
          toast.info(`📥 ${added} ${t('staff.new_payment_receipts_submitted', added > 1 ? 'new payment receipts submitted — review now!' : 'new payment receipt submitted — review now!')}`);
          newSubmissionsAlert.value = true;
        }
        
        pendingPaymentsCount.value = newPendingCount;
        refundData.value = newData;
      }
    } catch (error) {
      if (!silent) {
        console.error('Error loading finance data:', error);
        toast.error(t('staff.failed_load_refund_records', 'Failed to load refund records'));
      }
    } finally {
      if (!silent) loading.value = false;
    }
  };

  const openInvoiceModal = (reg) => {
    selectedRegForInvoice.value = reg;
    showInvoiceModal.value = true;
  };

  const openReceiptLightbox = (url) => {
    lightboxImageUrl.value = url;
    showReceiptLightbox.value = true;
  };

  const approvePayment = async (payment) => {
    approvingPaymentId.value = payment.id;
    try {
      const response = await api.put(`/payments/${payment.id}`, {
        status: 'completed'
      });
      if (response.data.success) {
        payment.status = 'completed';
        toast.success(t('staff.payment_approved', 'Payment approved successfully!'));
        // 🎉 Confetti on approval!
        confettiRef.value?.fire();
      }
    } catch (error) {
      console.error('Error approving payment:', error);
      toast.error(t('staff.failed_approve_payment', 'Failed to approve payment'));
    } finally {
      approvingPaymentId.value = null;
    }
  };

  const rejectPayment = async (payment) => {
    const confirmed = await confirm({
      title: t('staff.reject_payment_title', 'Reject Payment?'),
      message: t('staff.reject_payment_msg', 'Are you sure you want to reject this payment? The student will be notified.'),
      confirmLabel: t('staff.reject', 'Reject'),
      variant: 'danger'
    });
    if (!confirmed) return;
    
    approvingPaymentId.value = payment.id;
    try {
      const response = await api.put(`/payments/${payment.id}`, {
        status: 'failed'
      });
      if (response.data.success) {
        payment.status = 'failed';
        toast.success(t('staff.payment_rejected', 'Payment rejected'));
      }
    } catch (error) {
      console.error('Error rejecting payment:', error);
      toast.error(t('staff.failed_reject_payment', 'Failed to reject payment'));
    } finally {
      approvingPaymentId.value = null;
    }
  };

  const processSingleRefund = async (reg) => {
    processingId.value = reg.id;
    try {
      const response = await api.patch(`/finance/refund/${reg.id}`, {
        refundAmount: reg.refundableAmount || 0
      });
      
      if (response.data.success) {
        const index = refundData.value.findIndex(r => r.id === reg.id);
        if (index !== -1) {
          refundData.value[index] = { ...refundData.value[index], ...response.data.data };
        }
        toast.success(t('staff.refund_processed_success', 'Refund processed successfully'));
      }
    } catch (error) {
      console.error('Error processing refund:', error);
      toast.error(t('staff.failed_process_refund', 'Failed to process refund'));
    } finally {
      processingId.value = null;
    }
  };

  const handleBulkRefund = async () => {
    processing.value = true;
    try {
      const response = await api.post('/finance/refund/bulk', {
        registrationIds: selectedIds.value
      });
      
      if (response.data.success) {
        toast.success(t('staff.bulk_refund_success', { count: selectedIds.value.length }, `Successfully processed ${selectedIds.value.length} refunds`));
        selectedIds.value = [];
        await loadRefundData();
      }
    } catch (error) {
      console.error('Error bulk refunding:', error);
      toast.error(t('staff.failed_bulk_refunds', 'Failed to process bulk refunds'));
    } finally {
      processing.value = false;
    }
  };

  const handlePaymentImport = async (event) => {
    const file = event.target.files[0];
    if (!file) return;

    importingPayments.value = true;
    const formData = new FormData();
    formData.append('file', file);

    try {
      const response = await api.post('/import/payments', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      
      if (response.data.success) {
        toast.success(response.data.message);
        await loadRefundData();
      }
    } catch (error) {
      console.error('Error importing payments:', error);
      toast.error(error.response?.data?.message || t('staff.failed_import_payments', 'Failed to import payments'));
    } finally {
      importingPayments.value = false;
      if (event.target) event.target.value = '';
    }
  };

  const formatCurrency = (amt) => {
    return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(amt);
  };

  const formatDate = (date) => {
    if (!date) return '';
    return new Date(date).toLocaleDateString('vi-VN');
  };

  const initListeners = () => {
    loadRefundData();
    // Poll silently every 10s to detect new student payments
    const interval = setInterval(() => {
      loadRefundData(true);
    }, 10000);

    return () => {
      clearInterval(interval);
    };
  };

  return {
    refundData,
    loading,
    processing,
    importingPayments,
    paymentImportInput,
    processingId,
    searchQuery,
    filterStatus,
    selectedIds,
    showInvoiceModal,
    selectedRegForInvoice,
    pendingPaymentsCount,
    newSubmissionsAlert,
    confettiRef,
    showReceiptLightbox,
    lightboxImageUrl,
    approvingPaymentId,
    refundedCount,
    pendingCount,
    filteredRefunds,
    isAllSelected,
    toggleSelectAll,
    loadRefundData,
    openInvoiceModal,
    openReceiptLightbox,
    approvePayment,
    rejectPayment,
    processSingleRefund,
    handleBulkRefund,
    handlePaymentImport,
    formatCurrency,
    formatDate,
    initListeners,
    navigation,
    bottomNavigation
  };
}
