import { ref, computed } from 'vue';
import { useI18n } from 'vue-i18n';
import { useAuthStore } from '@/stores/auth';
import api from '@/services/api';

export function useStaffDashboard() {
  const authStore = useAuthStore();
  const { t } = useI18n();

  const user = computed(() => authStore.user);

  const navigation = computed(() => [
    { path: '/staff', icon: 'dashboard', label: t('staff.nav_dashboard') },
    { path: '/staff/analytics', icon: 'analytics', label: t('staff.nav_analytics') },
    { path: '/staff/qr-scanner', icon: 'qr_code_scanner', label: t('staff.nav_qr') },
    { path: '/staff/gown-collection', icon: 'checkroom', label: t('staff.nav_gown') },
    { path: '/staff/logistics', icon: 'inventory_2', label: t('staff.nav_logistics') },
    { path: '/staff/finance', icon: 'payments', label: t('staff.nav_refunds') },
    { path: '/staff/seat-management', icon: 'event_seat', label: t('staff.nav_seat') },
    { path: '/staff/student-list', icon: 'group', label: t('staff.nav_students') },
    { path: '/staff/monitor', icon: 'monitor_heart', label: t('staff.nav_monitor') },
    { path: '/staff/settings', icon: 'settings', label: t('staff.nav_settings') },
    { path: '/staff/chat', icon: 'support_agent', label: t('staff.nav_chat') }
  ]);

  const bottomNavigation = computed(() => [
    { path: '/staff', icon: 'home', label: t('staff.nav_home') },
    { path: '/staff/qr-scanner', icon: 'qr_code_scanner', label: t('staff.nav_scan') },
    { path: '/staff/gown-collection', icon: 'checkroom', label: t('staff.nav_gown') },
    { path: '/staff/logistics', icon: 'inventory_2', label: t('staff.nav_logistics') },
    { path: '/staff/finance', icon: 'payments', label: t('staff.nav_refunds') },
    { path: '/staff/student-list', icon: 'group', label: t('staff.nav_students') }
  ]);

  const currentDate = new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'long', year: 'numeric' });

  // Real-time data from MongoDB
  const loading = ref(true);
  const statistics = ref(null);
  const recentRegistrations = ref([]);

  // Computed stats for UI
  const stats = computed(() => {
    if (!statistics.value) return [];
    
    const { overview, gowns } = statistics.value;
    
    return [
      {
        icon: 'groups',
        value: overview?.totalRegistrations || 0,
        label: t('staff.total_registrations', 'Total Registrations'),
        iconBgClass: 'bg-blue-600',
        badge: { 
          text: `+${overview?.recentRegistrations || 0} ${t('staff.recent', 'recent')}`, 
          class: 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300' 
        },
        progress: overview?.registrationRate || 0,
        progressClass: 'bg-blue-600'
      },
      {
        icon: 'verified_user',
        value: overview?.confirmedRegistrations || 0,
        label: t('staff.confirmed_students', 'Confirmed Students'),
        iconBgClass: 'bg-emerald-600',
        badge: { 
          text: `${overview?.registrationRate || 0}%`, 
          class: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-300' 
        },
        progress: overview?.registrationRate || 0,
        progressClass: 'bg-emerald-600'
      },
      {
        icon: 'confirmation_number',
        value: overview?.totalTickets || 0,
        label: t('staff.tickets_generated', 'Tickets Generated'),
        iconBgClass: 'bg-purple-600',
        badge: { 
          text: `${overview?.ticketGenerationRate || 0}%`, 
          class: 'bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-300' 
        },
        progress: overview?.ticketGenerationRate || 0,
        progressClass: 'bg-purple-600'
      },
      {
        icon: 'checkroom',
        value: gowns?.totalCollected || 0,
        label: t('staff.gowns_collected', 'Gowns Collected'),
        iconBgClass: 'bg-orange-600',
        badge: { 
          text: `${gowns?.collectionRate || 0}%`, 
          class: 'bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-300' 
        },
        progress: gowns?.collectionRate || 0,
        progressClass: 'bg-orange-600'
      }
    ];
  });

  // Chart Data
  const majorsChartData = computed(() => {
    if (!statistics.value?.charts?.majorsDistribution || statistics.value.charts.majorsDistribution.length === 0) return null;
    const data = statistics.value.charts.majorsDistribution;
    return {
      labels: data.map(d => d.major),
      datasets: [{
        data: data.map(d => d.count),
        backgroundColor: ['#0ea5e9', '#10b981', '#f59e0b', '#8b5cf6', '#ef4444', '#64748b', '#14b8a6', '#f43f5e']
      }]
    };
  });

  const timelineChartData = computed(() => {
    if (!statistics.value?.charts?.registrationTimeline) return null;
    const data = [...statistics.value.charts.registrationTimeline].reverse();
    return {
      labels: data.map(d => {
        const parts = d.date.split('-');
        return `${parts[2]}/${parts[1]}`;
      }),
      datasets: [{
        label: 'Registrations',
        data: data.map(d => d.count),
        borderColor: '#0ea5e9',
        tension: 0.4,
        fill: true,
        backgroundColor: 'rgba(14, 165, 233, 0.1)'
      }]
    };
  });

  const quickActions = computed(() => [
    { 
      icon: 'qr_code_scanner', 
      label: t('staff.scan_qr', 'Scan QR Code'), 
      path: '/staff/qr-scanner', 
      variant: 'primary',
      description: t('staff.verify_student_tickets', 'Verify student tickets')
    },
    { 
      icon: 'analytics', 
      label: t('staff.ceremony_analytics', 'Ceremony Analytics'), 
      path: '/staff/analytics', 
      variant: 'secondary',
      description: t('staff.real_time_stats', 'Real-time stats & charts')
    },
    { 
      icon: 'checkroom', 
      label: t('staff.gown_collection', 'Gown Collection'), 
      path: '/staff/gown-collection',
      description: t('staff.manage_gown_distribution', 'Manage gown distribution')
    },
    { 
      icon: 'event_seat', 
      label: t('staff.seat_management', 'Seat Management'), 
      path: '/staff/seat-management',
      description: t('staff.view_seat_assignments', 'View seat assignments')
    },
    { 
      icon: 'inventory_2', 
      label: t('staff.item_logistics', 'Item Logistics'), 
      path: '/staff/logistics',
      variant: 'secondary',
      description: t('staff.invitations_wristbands', 'Invitations & Wristbands')
    },
    { 
      icon: 'payments', 
      label: t('staff.refunds', 'Refunds'), 
      path: '/staff/finance',
      description: t('staff.manage_deposit_refunds', 'Manage deposit refunds')
    },
    { 
      icon: 'group', 
      label: t('staff.student_list', 'Student List'), 
      path: '/staff/student-list',
      description: t('staff.view_all_students', 'View all students')
    }
  ]);

  const scanStats = computed(() => {
    return {
      valid: 0,
      invalid: 0,
      total: 0
    };
  });

  // Recent activity computed from registrations
  const recentActivity = computed(() => {
    if (!recentRegistrations.value || recentRegistrations.value.length === 0) {
      return [];
    }
    
    return recentRegistrations.value.slice(0, 5).map((reg) => {
      const timeAgo = getTimeAgo(new Date(reg.createdAt));
      
      return {
        id: reg.id,
        icon: 'how_to_reg',
        iconBgClass: 'bg-indigo-600',
        title: t('staff.new_registration', 'New Registration'),
        description: `${reg.userId?.fullName || t('staff.unknown', 'Unknown')} - ${reg.userId?.studentId || 'N/A'}`,
        time: timeAgo,
        badge: { 
          text: reg.registrationStatus === 'confirmed' ? t('staff.confirmed', 'Confirmed') : t('staff.pending', 'Pending'), 
          class: reg.registrationStatus === 'confirmed' 
            ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-300' 
            : 'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-300'
        }
      };
    });
  });

  // Load dashboard statistics
  const loadStatistics = async () => {
    loading.value = true;
    try {
      const response = await api.get('/staff/statistics');
      if (response.data.success) {
        statistics.value = response.data.data;
      }
    } catch (error) {
      console.error('Error loading statistics:', error);
    } finally {
      loading.value = false;
    }
  };

  // Load recent registrations
  const loadRecentRegistrations = async () => {
    try {
      const response = await api.get('/staff/registrations/recent?limit=10');
      if (response.data.success) {
        recentRegistrations.value = response.data.data.registrations;
      }
    } catch (error) {
      console.error('Error loading recent registrations:', error);
    }
  };

  // Helper function
  const getTimeAgo = (date) => {
    const seconds = Math.floor((new Date() - date) / 1000);
    
    if (seconds < 60) return t('staff.just_now', 'just now');
    if (seconds < 3600) return `${Math.floor(seconds / 60)} ${t('staff.minutes_ago', 'minutes ago')}`;
    if (seconds < 86400) return `${Math.floor(seconds / 3600)} ${t('staff.hours_ago', 'hours ago')}`;
    return `${Math.floor(seconds / 86400)} ${t('staff.days_ago', 'days ago')}`;
  };

  const initListeners = () => {
    loadStatistics();
    loadRecentRegistrations();

    // Socket.io Real-time synchronization
    const socket = window._ceremonySocket;
    const updateAll = () => {
      loadStatistics();
      loadRecentRegistrations();
    };
    const updateStatsOnly = () => {
      loadStatistics();
    };

    if (socket) {
      socket.on('registration:created', updateAll);
      socket.on('registration:updated', updateAll);
      socket.on('registration:cancelled', updateAll);
      socket.on('registration:status_updated', updateAll);
      socket.on('payment:completed', updateStatsOnly);
      socket.on('logistics:collected', updateAll);
      socket.on('logistics:updated', updateStatsOnly);
      socket.on('gown:updated', updateStatsOnly);
      socket.on('ceremony:ticket_scanned', updateStatsOnly);
    }

    return () => {
      if (socket) {
        socket.off('registration:created', updateAll);
        socket.off('registration:updated', updateAll);
        socket.off('registration:cancelled', updateAll);
        socket.off('registration:status_updated', updateAll);
        socket.off('payment:completed', updateStatsOnly);
        socket.off('logistics:collected', updateAll);
        socket.off('logistics:updated', updateStatsOnly);
        socket.off('gown:updated', updateStatsOnly);
        socket.off('ceremony:ticket_scanned', updateStatsOnly);
      }
    };
  };

  return {
    user,
    navigation,
    bottomNavigation,
    currentDate,
    loading,
    stats,
    majorsChartData,
    timelineChartData,
    quickActions,
    scanStats,
    recentActivity,
    loadStatistics,
    loadRecentRegistrations,
    initListeners
  };
}
