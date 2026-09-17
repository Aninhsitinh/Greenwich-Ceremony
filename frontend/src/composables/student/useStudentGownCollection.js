import { ref, computed, nextTick } from 'vue';
import { useI18n } from 'vue-i18n';
import { useRouter } from 'vue-router';
import { useAuthStore } from '@/stores/auth';
import { useToast } from 'vue-toastification';
import api from '@/services/api';
import QRCodeStyling from 'qr-code-styling';

export function useStudentGownCollection() {
  const router = useRouter();
  const authStore = useAuthStore();
  const { t } = useI18n();
  const toast = useToast();

  const gownRequest = ref(null);
  const selectedSize = ref(null);
  const scheduledDate = ref('');
  const notes = ref('');
  const isSubmitting = ref(false);
  const showForm = ref(false);
  const hasTicket = ref(false);
  const paymentCompleted = ref(false);
  const settings = ref(null);

  const isCollected = computed(() => {
    return gownRequest.value?.status === 'collected' && 
           gownRequest.value?.invitationCollected && 
           gownRequest.value?.wristbandCollected;
  });

  const isSizeLocked = computed(() => {
    if (!gownRequest.value) return false;
    // Lock if any item is collected or status is collected
    return gownRequest.value.status === 'collected' || 
           gownRequest.value.invitationCollected || 
           gownRequest.value.wristbandCollected;
  });

  const initQr = (containerEl) => {
    if (!containerEl || isCollected.value) return;
    if (!authStore.user) {
      console.warn('[initQr] User is not logged in, cannot generate QR code.');
      return;
    }

    const qrData = JSON.stringify({
      userId: authStore.user.id,
      studentId: authStore.user.studentId,
      size: selectedSize.value, // Send selected size to backend during scan
      type: 'logistics'
    });

    const themeColor = "#000000"; // Solid Black for peak scanner contrast

    const qrCode = new QRCodeStyling({
      width: 256,
      height: 256,
      type: 'svg',
      data: qrData,
      dotsOptions: {
        color: themeColor,
        type: "rounded"
      },
      backgroundOptions: {
        color: "#ffffff",
      },
      cornersSquareOptions: {
        type: "extra-rounded",
        color: themeColor
      },
      cornersDotOptions: {
        type: "dot",
        color: themeColor
      }
    });

    containerEl.innerHTML = '';
    qrCode.append(containerEl);
  };

  const gownSizes = computed(() => {
    if (settings.value?.gownSizes && settings.value.gownSizes.length > 0) {
      return settings.value.gownSizes.map(size => ({
        value: size.id,
        label: size.name,
        height: size.height,
        weight: size.weight,
        length: size.length,
        chest: size.chest
      }));
    }
    return [
      { value: '1', label: 'S', height: '150 - 159 cm', weight: '40 - 52 kg', length: '105 cm', chest: '110 cm' },
      { value: '2', label: 'M', height: '160 - 169 cm', weight: '53 - 65 kg', length: '112 cm', chest: '116 cm' },
      { value: '3', label: 'L', height: '170 - 179 cm', weight: '66 - 78 kg', length: '120 cm', chest: '122 cm' },
      { value: '4', label: 'XL', height: '180 - 189 cm', weight: '79 - 90 kg', length: '127 cm', chest: '128 cm' }
    ];
  });

  const canRequestGown = computed(() => {
    return hasTicket.value && paymentCompleted.value;
  });

  const minDate = computed(() => {
    if (settings.value?.gownCollectionStartDate) {
      return new Date(settings.value.gownCollectionStartDate).toISOString().split('T')[0];
    }
    return new Date().toISOString().split('T')[0]; // Fallback to today
  });

  const maxDate = computed(() => {
    if (settings.value?.gownCollectionEndDate) {
      return new Date(settings.value.gownCollectionEndDate).toISOString().split('T')[0];
    }
    const date = new Date();
    date.setMonth(date.getMonth() + 2);
    return date.toISOString().split('T')[0]; // Fallback to 2 months from now
  });

  const formatDate = (dateStr) => {
    const date = new Date(dateStr);
    return date.toLocaleDateString(t('locale') === 'vi' ? 'vi-VN' : 'en-GB', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric'
    });
  };

  const fetchGownRequest = async (containerEl) => {
    // Nạp cache trước
    const cachedGown = localStorage.getItem('offline_gown_collection');
    if (cachedGown) {
      gownRequest.value = JSON.parse(cachedGown);
      selectedSize.value = gownRequest.value.size;
      scheduledDate.value = new Date(gownRequest.value.scheduledDate).toISOString().split('T')[0];
      notes.value = gownRequest.value.notes || '';
      if (gownRequest.value.status === 'scheduled' && containerEl) {
        setTimeout(() => initQr(containerEl), 100);
      }
    }

    try {
      const response = await api.get('/gown-collection/my-collection');
      if (response.data.success && response.data.data.gownCollection) {
        gownRequest.value = response.data.data.gownCollection;
        localStorage.setItem('offline_gown_collection', JSON.stringify(gownRequest.value));
        selectedSize.value = gownRequest.value.size;
        scheduledDate.value = new Date(gownRequest.value.scheduledDate).toISOString().split('T')[0];
        notes.value = gownRequest.value.notes || '';
        
        // Trigger QR generation
        if (gownRequest.value.status === 'scheduled' && containerEl) {
          setTimeout(() => initQr(containerEl), 100);
        }
      } else {
        // API returned success but no gownCollection → data was deleted
        gownRequest.value = null;
        selectedSize.value = null;
        scheduledDate.value = '';
        notes.value = '';
        localStorage.removeItem('offline_gown_collection');
      }
    } catch (error) {
      console.log('No existing gown request found on server, clearing cache.');
      gownRequest.value = null;
      selectedSize.value = null;
      scheduledDate.value = '';
      notes.value = '';
      localStorage.removeItem('offline_gown_collection');
    }
  };

  const checkTicketAndPayment = async () => {
    // Check ticket
    try {
      const response = await api.get('/tickets/me');
      if (response.data.success) {
        const tickets = response.data.data.tickets || [];
        hasTicket.value = tickets.length > 0;
      }
    } catch (error) {
      hasTicket.value = false;
    }
    
    // Check payment
    try {
      const paymentRes = await api.get('/payments/my-payments');
      if (paymentRes.data.success) {
        const payments = paymentRes.data.data.payments || [];
        paymentCompleted.value = payments.some(p => p.status === 'completed');
      }
    } catch (error) {
      paymentCompleted.value = false;
    }
  };

  const fetchSettings = async () => {
    // Nạp cache trước từ settings trong offline_dashboard
    const cachedDashboard = localStorage.getItem('offline_dashboard');
    if (cachedDashboard) {
      const cache = JSON.parse(cachedDashboard);
      if (cache.settings) {
        settings.value = cache.settings;
      }
    }

    try {
      const campus = authStore.user?.campus || 'HCM';
      const response = await api.get(`/settings/${campus}`);
      if (response.data.success) {
        settings.value = response.data.data;
      }
    } catch (error) {
      console.error('Error fetching settings:', error);
    }
  };

  const handleSizeSelect = async (size, containerEl) => {
    if (gownRequest.value?.status === 'collected') return; // Lock only if collected
    selectedSize.value = size;
    // NO AUTO-SAVE here. Defer to Staff Scan.
    nextTick(() => {
      if (containerEl) initQr(containerEl);
    });
  };

  const submitRequest = async () => {
    if (!selectedSize.value) {
      toast.warning(t('student.select_size_error', 'Please select a size'));
      return;
    }

    isSubmitting.value = true;

    try {
      const requestData = {
        size: selectedSize.value,
        scheduledDate: new Date().toISOString(),
        collectionLocation: settings.value?.gownCollectionLocation || 'TBA',
        depositAmount: 500000,
        depositPaid: false,
        notes: 'Quick collection request'
      };

      let response;
      if (gownRequest.value) {
        response = await api.put('/gown-collection', requestData);
      } else {
        response = await api.post('/gown-collection', requestData);
      }

      if (response.data.success) {
        // alert removed for smoother auto-save
        await fetchGownRequest();
        showForm.value = false;
      }
    } catch (error) {
      console.error('Error submitting request:', error);
      toast.error(error.response?.data?.message || t('common.error'));
    } finally {
      isSubmitting.value = false;
    }
  };

  const initListeners = async (containerEl) => {
    await Promise.all([
      checkTicketAndPayment(),
      fetchSettings(),
      fetchGownRequest(containerEl)
    ]);

    // Real-time logistics sync
    if (window._ceremonySocket) {
      const handleSync = () => {
        fetchGownRequest(containerEl);
      };
      window._ceremonySocket.on('logistics:collected', handleSync);

      return () => {
        window._ceremonySocket.off('logistics:collected', handleSync);
      };
    }
    return () => {};
  };

  // Navigation
  const navigation = computed(() => [
    { path: '/student/dashboard', icon: 'dashboard', label: t('student.nav_dashboard') },
    { path: '/student/profile', icon: 'person', label: t('student.nav_profile') },
    { path: '/student/ticket', icon: 'qr_code_2', label: t('student.nav_ticket') },
    { path: '/student/invitations', icon: 'mail', label: t('student.nav_invitations', 'Invitations') },
    { path: '/student/seat-booking', icon: 'event_seat', label: t('student.nav_seats') },
    { path: '/student/gown-collection', icon: 'checkroom', label: t('student.nav_gown') },
    { path: '/student/booking-confirmation', icon: 'payments', label: t('student.nav_payments') },
    { path: '/student/chat', icon: 'support_agent', label: t('student.nav_chat') }
  ]);

  const bottomNavigation = computed(() => [
    { path: '/student/dashboard', icon: 'dashboard', label: t('student.nav_home') },
    { path: '/student/ticket', icon: 'qr_code_2', label: t('student.nav_ticket_short') },
    { path: '/student/seat-booking', icon: 'event_seat', label: t('student.nav_seats_short') },
    { path: '/student/profile', icon: 'person', label: t('student.nav_profile') }
  ]);

  return {
    gownRequest,
    selectedSize,
    scheduledDate,
    notes,
    isSubmitting,
    showForm,
    hasTicket,
    settings,
    isCollected,
    paymentCompleted,
    isSizeLocked,
    gownSizes,
    canRequestGown,
    minDate,
    maxDate,
    formatDate,
    handleSizeSelect,
    submitRequest,
    initQr,
    initListeners,
    navigation,
    bottomNavigation
  };
}
