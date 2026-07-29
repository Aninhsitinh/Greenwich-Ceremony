import { ref, computed, onMounted, onActivated, onUnmounted } from 'vue';
import { useI18n } from 'vue-i18n';
import { useRouter } from 'vue-router';
import { useAuthStore } from '@/stores/auth';
import api from '@/services/api';
import socketService from '@/services/socketService';

export function useStudentDashboard() {
  const router = useRouter();
  const authStore = useAuthStore();
  const { t } = useI18n();

  const user = computed(() => authStore.user);

  // States
  const registrationData = ref(null);
  const ticketData = ref(null);
  const seatData = ref(null);
  const gownCollectionData = ref(null);
  const paymentData = ref(null);
  const loading = ref(true);
  const updatingCollection = ref(false);
  const isOnline = ref(navigator.onLine);

  // Countdown and Settings States
  const countdown = ref({ days: 0, hours: 0, mins: 0 });
  const ceremonyDate = ref(null);
  const ceremonyLocation = ref(null);
  const ceremonyMapLink = ref(null);
  const registrationDeadline = ref(null);
  const gownCollectionStartDate = ref(null);
  const gownCollectionEndDate = ref(null);
  const gownCollectionLocation = ref(null);
  const gownCollectionMapLink = ref(null);
  const rehearsalDate = ref(null);
  const rehearsalLocation = ref(null);
  const rehearsalMapLink = ref(null);

  const ceremonyYear = computed(() => {
    if (!ceremonyDate.value) return new Date().getFullYear().toString();
    return new Date(ceremonyDate.value).getFullYear();
  });

  const updateCountdown = () => {
    if (!ceremonyDate.value) return;
    const targetDate = new Date(ceremonyDate.value);
    const now = new Date();
    const diff = targetDate - now;

    if (diff > 0) {
      countdown.value = {
        days: Math.floor(diff / (1000 * 60 * 60 * 24)),
        hours: Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60)),
        mins: Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60))
      };
    } else {
      countdown.value = { days: 0, hours: 0, mins: 0 };
    }
  };

  const formatDateShort = (date) => {
    if (!date) return '2026';
    return new Date(date).toLocaleDateString('en-GB', { day: '2-digit', month: 'short' });
  };

  const formatCurrency = (amount) => {
    if (!amount) return '0';
    return new Intl.NumberFormat('vi-VN').format(amount);
  };

  const formatDate = (date) => {
    if (!date) return '';
    return new Date(date).toLocaleDateString('en-GB', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  // Cache helpers
  const loadDashboardCache = () => {
    const cachedDashboard = localStorage.getItem('offline_dashboard');
    if (cachedDashboard) {
      const cache = JSON.parse(cachedDashboard);
      ceremonyDate.value = cache.settings?.ceremonyDate;
      ceremonyLocation.value = cache.settings?.ceremonyLocation;
      ceremonyMapLink.value = cache.settings?.ceremonyMapLink;
      registrationDeadline.value = cache.settings?.registrationDeadline;
      gownCollectionStartDate.value = cache.settings?.gownCollectionStartDate;
      gownCollectionEndDate.value = cache.settings?.gownCollectionEndDate;
      gownCollectionLocation.value = cache.settings?.gownCollectionLocation;
      gownCollectionMapLink.value = cache.settings?.gownCollectionMapLink;
      rehearsalDate.value = cache.settings?.rehearsalDate;
      rehearsalLocation.value = cache.settings?.rehearsalLocation;
      rehearsalMapLink.value = cache.settings?.rehearsalMapLink;
      registrationData.value = cache.registration;
      ticketData.value = cache.ticket;
      seatData.value = cache.seats;
      gownCollectionData.value = cache.gown;
      paymentData.value = cache.payments;
      updateCountdown();
    }
  };

  const saveDashboardCache = () => {
    localStorage.setItem('offline_dashboard', JSON.stringify({
      settings: {
        ceremonyDate: ceremonyDate.value,
        ceremonyLocation: ceremonyLocation.value,
        ceremonyMapLink: ceremonyMapLink.value,
        registrationDeadline: registrationDeadline.value,
        gownCollectionStartDate: gownCollectionStartDate.value,
        gownCollectionEndDate: gownCollectionEndDate.value,
        gownCollectionLocation: gownCollectionLocation.value,
        gownCollectionMapLink: gownCollectionMapLink.value,
        rehearsalDate: rehearsalDate.value,
        rehearsalLocation: rehearsalLocation.value,
        rehearsalMapLink: rehearsalMapLink.value,
      },
      registration: registrationData.value,
      ticket: ticketData.value,
      seats: seatData.value,
      gown: gownCollectionData.value,
      payments: paymentData.value
    }));
  };

  // Load journey progress
  const loadJourneyProgress = async () => {
    // Nạp cache trước để hiển thị giao diện và progress bar lập tức (Stale-While-Revalidate)
    loadDashboardCache();
    
    if (registrationData.value || ticketData.value || ceremonyDate.value) {
      loading.value = false;
    } else {
      loading.value = true;
    }

    try {
      if (!isOnline.value) {
        loading.value = false;
        return;
      }

      // Load settings
      try {
        const settingsRes = await api.get('/settings');
        if (settingsRes.data.success) {
          ceremonyDate.value = settingsRes.data.data.ceremonyDate;
          ceremonyLocation.value = settingsRes.data.data.ceremonyLocation;
          ceremonyMapLink.value = settingsRes.data.data.ceremonyMapLink;
          registrationDeadline.value = settingsRes.data.data.registrationDeadline;
          gownCollectionStartDate.value = settingsRes.data.data.gownCollectionStartDate;
          gownCollectionEndDate.value = settingsRes.data.data.gownCollectionEndDate;
          gownCollectionLocation.value = settingsRes.data.data.gownCollectionLocation;
          gownCollectionMapLink.value = settingsRes.data.data.gownCollectionMapLink;
          rehearsalDate.value = settingsRes.data.data.rehearsalDate;
          rehearsalLocation.value = settingsRes.data.data.rehearsalLocation;
          rehearsalMapLink.value = settingsRes.data.data.rehearsalMapLink;
          updateCountdown();
        }
      } catch (err) {
        console.error('Error loading settings:', err);
      }

      // Load registration
      try {
        const regRes = await api.get('/registrations/me');
        if (regRes.data.success && regRes.data.data.registration) {
          registrationData.value = regRes.data.data.registration;
        } else {
          registrationData.value = null;
        }
      } catch (err) {
        registrationData.value = null;
        if (err.response?.status !== 404) {
          console.error('Error loading registration:', err);
        }
      }

      // Load ticket
      try {
        const ticketRes = await api.get('/tickets/me');
        if (ticketRes.data.success && ticketRes.data.data.tickets && ticketRes.data.data.tickets.length > 0) {
          ticketData.value = ticketRes.data.data.tickets[0];
        } else {
          ticketData.value = null;
        }
      } catch (err) {
        ticketData.value = null;
        if (err.response?.status !== 404) {
          console.error('Error loading ticket:', err);
        }
      }

      // Load seats
      try {
        const seatsRes = await api.get('/seats/my-bookings');
        if (seatsRes.data.success && seatsRes.data.data.bookings) {
          seatData.value = seatsRes.data.data.bookings;
        } else {
          seatData.value = null;
        }
      } catch (err) {
        seatData.value = null;
        if (err.response?.status !== 404) {
          console.error('Error loading seats:', err);
        }
      }

      // Load gown collection
      try {
        const gownRes = await api.get('/gown-collection/my-collection');
        if (gownRes.data.success && gownRes.data.data.gownCollection) {
          gownCollectionData.value = gownRes.data.data.gownCollection;
        } else {
          gownCollectionData.value = null;
        }
      } catch (err) {
        gownCollectionData.value = null;
        if (err.response?.status !== 404) {
          console.error('Error loading gown collection:', err);
        }
      }

      // Load payments
      try {
        const paymentRes = await api.get('/payments/my-payments');
        if (paymentRes.data.success && paymentRes.data.data.payments) {
          paymentData.value = paymentRes.data.data.payments;
        } else {
          paymentData.value = null;
        }
      } catch (error) {
        paymentData.value = null;
        console.error('Error loading payments:', error);
      }

      saveDashboardCache();
    } catch (err) {
      console.error('General loading error', err);
      loadDashboardCache();
    } finally {
      loading.value = false;
    }
  };

  const loadDashboardData = loadJourneyProgress; // Alias matching line 642

  const toggleCollection = async (item) => {
    if (!registrationData.value) return;

    updatingCollection.value = true;
    try {
      const payload = {};
      if (item === 'invitation') {
        payload.invitationCollected = !registrationData.value.invitationCollected;
      } else {
        payload.wristbandCollected = !registrationData.value.wristbandCollected;
      }

      const response = await api.put('/registrations/me/logistics', payload);
      if (response.data.success) {
        registrationData.value = {
          ...registrationData.value,
          ...response.data.data.registration
        };
      }
    } catch (err) {
      console.error('Error updating collection:', err);
    } finally {
      updatingCollection.value = false;
    }
  };

  const handleOnline = () => { isOnline.value = true; updateCountdown(); loadJourneyProgress(); };
  const handleOffline = () => { isOnline.value = false; };

  // Navigation Setup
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

  const isCeremonyEnded = computed(() => {
    if (!ceremonyDate.value) return false;
    return new Date() > new Date(ceremonyDate.value);
  });

  // Checklist Setup
  const checklist = computed(() => {
    const paymentDone = !!user.value?.journeyPaymentCompleted || (paymentData.value && paymentData.value.some(p => p.status === 'completed' && p.paymentType === 'gown_rental'));

    return [
      {
        label: t('journey.registration.label'),
        description: t('journey.registration.desc'),
        completed: !!registrationData.value,
        path: '/student/registration',
        action: t('journey.registration.action'),
        icon: 'edit_document',
        locked: false,
        helpText: t('journey.registration.help')
      },
      {
        label: t('journey.ticket.label'),
        description: t('journey.ticket.desc'),
        completed: !!ticketData.value,
        path: '/student/ticket',
        action: t('journey.ticket.action'),
        icon: 'qr_code_2',
        locked: !registrationData.value,
        helpText: t('journey.ticket.help')
      },
      {
        label: t('journey.payment.label'),
        description: t('journey.payment.desc'),
        completed: paymentDone,
        path: '/student/booking-confirmation',
        action: t('journey.payment.action'),
        icon: 'payments',
        locked: !ticketData.value,
        helpText: t('journey.payment.help')
      },
      {
        label: t('journey.gown.label'),
        description: t('journey.gown.desc'),
        completed: !!gownCollectionData.value,
        path: '/student/gown-collection',
        action: t('journey.gown.action'),
        icon: 'checkroom',
        locked: !paymentDone,
        helpText: t('journey.gown.help')
      },
      {
        label: t('journey.seats.label'),
        description: t('journey.seats.desc'),
        completed: !!seatData.value && seatData.value.length > 0,
        path: '/student/seat-booking',
        action: t('journey.seats.action'),
        icon: 'event_seat',
        locked: !paymentDone,
        helpText: t('journey.seats.help')
      },
      {
        label: t('student.gown_return_label'),
        description: t('student.gown_return_desc'),
        completed: gownCollectionData.value?.status === 'returned',
        path: '/student/gown-return',
        action: t('student.gown_return_action'),
        icon: 'assignment_return',
        locked: !isCeremonyEnded.value || gownCollectionData.value?.status !== 'collected',
        helpText: (!isCeremonyEnded.value || gownCollectionData.value?.status !== 'collected') 
                  ? t('student.gown_return_help_locked') 
                  : t('student.gown_return_help')
      }
    ];
  });

  const completedTasks = computed(() => checklist.value.filter(item => item.completed).length);
  const progressPercentage = computed(() => Math.round((completedTasks.value / checklist.value.length) * 100));

  // Stats Setup
  const stats = computed(() => {
    const isRegistered = registrationData.value && registrationData.value.registrationStatus !== 'cancelled';
    const gownStatus = gownCollectionData.value?.status ?
      gownCollectionData.value.status.charAt(0).toUpperCase() + gownCollectionData.value.status.slice(1) :
      'Pending';

    return [
      {
        icon: 'how_to_reg',
        value: isRegistered ? t('student.stats.done') : t('student.stats.pending'),
        label: t('student.stats.registration'),
        badge: isRegistered ? t('student.stats.success') : '',
        badgeClass: isRegistered
          ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400'
          : 'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400',
        iconBgClass: isRegistered ? 'bg-green-600' : 'bg-amber-500'
      },
      {
        icon: 'confirmation_number',
        value: ticketData.value ? '1' : '0',
        label: t('student.stats.tickets'),
        iconBgClass: ticketData.value ? 'bg-blue-600' : 'bg-gray-400'
      },
      {
        icon: 'event_seat',
        value: seatData.value ? seatData.value.length.toString() : '0',
        label: t('student.stats.seats_booked'),
        iconBgClass: seatData.value && seatData.value.length > 0 ? 'bg-purple-600' : 'bg-gray-400'
      },
      {
        icon: 'checkroom',
        value: gownStatus,
        label: t('student.stats.gown_status'),
        iconBgClass: gownCollectionData.value ? 'bg-indigo-600' : 'bg-amber-500'
      },
      {
        icon: 'schedule',
        value: countdown.value?.days || 0,
        label: t('student.stats.days_left'),
        badge: t('student.stats.soon'),
        badgeClass: 'bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-400',
        iconBgClass: 'bg-orange-600'
      }
    ];
  });

  // Timeline Helpers
  const getEventStatus = (startDate, endDate = null) => {
    if (!startDate) return { status: 'upcoming', badge: 'TBA', class: 'bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-400' };

    const now = new Date();
    const start = new Date(startDate);
    const end = endDate ? new Date(endDate) : new Date(start.getTime() + 24 * 60 * 60 * 1000);

    if (now > end) {
      return { status: 'completed', badge: 'COMPLETED', class: 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400' };
    } else if (now >= start && now <= end) {
      return { status: 'active', badge: 'ACTIVE', class: 'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400' };
    } else {
      return { status: 'upcoming', badge: 'UPCOMING', class: 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400' };
    }
  };

  const timeline = computed(() => {
    const gownStatus = getEventStatus(gownCollectionStartDate.value, gownCollectionEndDate.value);
    const rehearsalStatus = getEventStatus(rehearsalDate.value);
    const ceremonyStatus = getEventStatus(ceremonyDate.value);

    const now = new Date();
    const regDeadline = registrationDeadline.value ? new Date(registrationDeadline.value) : null;
    let regStatusFinal = {
      status: now > regDeadline ? 'completed' : 'active',
      badge: now > regDeadline ? 'COMPLETED' : 'OPEN',
      class: now > regDeadline
        ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400'
        : 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400'
    };

    return [
      {
        title: t('student.timeline_events.reg_title'),
        description: t('student.timeline_events.reg_desc'),
        date: registrationDeadline.value ? new Date(registrationDeadline.value).toLocaleDateString('en-GB', { day: '2-digit', month: '2-digit', year: 'numeric' }) : 'TBA',
        time: registrationDeadline.value ? new Date(registrationDeadline.value).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }) : 'TBA',
        location: 'Online',
        icon: 'app_registration',
        status: regStatusFinal.status,
        badge: regStatusFinal.badge,
        badgeClass: regStatusFinal.class
      },
      {
        title: t('student.timeline_events.gown_title'),
        description: t('student.timeline_events.gown_desc'),
        date: gownCollectionStartDate.value && gownCollectionEndDate.value ?
          `${new Date(gownCollectionStartDate.value).toLocaleDateString('en-GB', { day: '2-digit', month: '2-digit', year: 'numeric' })} - ${new Date(gownCollectionEndDate.value).toLocaleDateString('en-GB', { day: '2-digit', month: '2-digit', year: 'numeric' })}` :
          'TBA',
        time: gownCollectionStartDate.value && gownCollectionEndDate.value ?
          `${new Date(gownCollectionStartDate.value).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })} - ${new Date(gownCollectionEndDate.value).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })}` :
          'TBA',
        location: gownCollectionLocation.value || 'TBA',
        mapLink: gownCollectionMapLink.value,
        icon: 'checkroom',
        status: gownStatus.status,
        badge: gownStatus.badge,
        badgeClass: gownStatus.class
      },
      {
        title: t('student.timeline_events.rehearsal_title'),
        description: t('student.timeline_events.rehearsal_desc'),
        date: rehearsalDate.value ? new Date(rehearsalDate.value).toLocaleDateString('en-GB', { day: '2-digit', month: '2-digit', year: 'numeric' }) : 'TBA',
        time: rehearsalDate.value ? new Date(rehearsalDate.value).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }) : 'TBA',
        location: rehearsalLocation.value || 'TBA',
        mapLink: rehearsalMapLink.value,
        icon: 'groups',
        status: rehearsalStatus.status,
        badge: rehearsalStatus.badge,
        badgeClass: rehearsalStatus.class
      },
      {
        title: t('student.timeline_events.ceremony_title'),
        description: t('student.timeline_events.ceremony_desc'),
        date: ceremonyDate.value ? new Date(ceremonyDate.value).toLocaleDateString('en-GB', { day: '2-digit', month: '2-digit', year: 'numeric' }) : 'TBA',
        time: ceremonyDate.value ? new Date(ceremonyDate.value).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }) : 'TBA',
        location: ceremonyLocation.value || 'TBA',
        mapLink: ceremonyMapLink.value,
        icon: 'school',
        status: ceremonyStatus.status,
        badge: ceremonyStatus.badge,
        badgeClass: ceremonyStatus.class
      }
    ];
  });

  // Socket & Listeners Lifecycle
  onMounted(() => {
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    updateCountdown();
    const intervalId = setInterval(updateCountdown, 60000);

    if (authStore.user) {
      socketService.emit('ceremony:join', {
        role: authStore.user.role,
        name: authStore.user.fullName
      });

      socketService.on('student:registration_updated', (data) => {
        registrationData.value = data;
        saveDashboardCache();
      });

      socketService.on('student:status_updated', ({ status }) => {
        if (registrationData.value) {
          registrationData.value.registrationStatus = status;
          saveDashboardCache();
        }
      });

      socketService.on('payment:updated', (data) => {
        // If payment status changed to 'completed', update the user's journey flag immediately
        if (data?.status === 'completed') {
          authStore.user.journeyPaymentCompleted = true;
        }
        loadDashboardData();
      });

      socketService.on('refund:processed', () => {
        loadDashboardData();
      });

      socketService.on('student:logistics_updated', (data) => {
        gownCollectionData.value = data;
        saveDashboardCache();
      });

      socketService.on('logistics:collected', () => {
        loadDashboardData();
      });

      // Real-time seat assignment updates from staff
      socketService.on('seats:assigned', (data) => {
        console.log('[Student] Received seats:assigned event:', data);
        // Reload seat data and dashboard to reflect new assignment
        loadDashboardData();
      });

      socketService.on('settings:updated', () => {
        loadJourneyProgress();
      });
    }

    onUnmounted(() => {
      clearInterval(intervalId);
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
      socketService.off('student:registration_updated');
      socketService.off('student:status_updated');
      socketService.off('payment:updated');
      socketService.off('refund:processed');
      socketService.off('student:logistics_updated');
      socketService.off('logistics:collected');
      socketService.off('seats:assigned');
      socketService.off('settings:updated');
    });
  });

  onActivated(() => {
    loadJourneyProgress();
  });

  return {
    user,
    registrationData,
    ticketData,
    seatData,
    gownCollectionData,
    paymentData,
    loading,
    updatingCollection,
    isOnline,
    countdown,
    ceremonyDate,
    ceremonyYear,
    navigation,
    bottomNavigation,
    checklist,
    completedTasks,
    progressPercentage,
    stats,
    timeline,
    loadJourneyProgress,
    toggleCollection,
    formatCurrency,
    formatDateShort
  };
}
