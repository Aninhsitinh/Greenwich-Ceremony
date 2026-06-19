import { ref, computed } from 'vue';
import { useI18n } from 'vue-i18n';
import { io } from 'socket.io-client';
import api from '@/services/api';
import { useAuthStore } from '@/stores/auth';

export function useStaffCeremonyMonitor() {
  const { t } = useI18n();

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
    { path: '/staff/seat-management', icon: 'event_seat', label: t('staff.nav_seat') },
    { path: '/staff/gown-collection', icon: 'checkroom', label: t('staff.nav_gown') },
    { path: '/staff/student-list', icon: 'group', label: t('staff.nav_students') }
  ];

  const isFocusMode = ref(false);

  // Data state
  const ceremonyConnected = ref(false);
  const onStageInfo = ref(null);
  const recentCheckins = ref([]);
  const activityLog = ref([]);
  const waitingList = ref([]);
  const filterMajor = ref('');
  const loadingQueue = ref(false);
  const loadingCheckins = ref(false);
  let socket = null;

  const formatTS = (ts) => {
    if (!ts) return '';
    return new Date(ts).toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit', second: '2-digit' });
  };

  const statusLabel = (s) => ({ waiting: t('common.waiting', 'Waiting'), ready: t('common.ready', 'Ready'), on_stage: t('staff.on_stage', 'On Stage'), completed: t('common.done', 'Done'), holding: t('common.holding', 'Holding') }[s] || s);
  const statusDot = (s) => ({ waiting: 'bg-gray-400', ready: 'bg-yellow-400', on_stage: 'bg-red-500', completed: 'bg-green-500', holding: 'bg-purple-500' }[s] || 'bg-gray-400');
  const statusBadge = (s) => ({
    waiting: 'bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-400',
    ready: 'bg-yellow-100 dark:bg-yellow-900/30 text-yellow-700 dark:text-yellow-400',
    on_stage: 'bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-400',
    completed: 'bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400',
    holding: 'bg-purple-100 dark:bg-purple-900/30 text-purple-700 dark:text-purple-400'
  }[s] || 'bg-gray-100 text-gray-600');

  // Initial Fetch Queue
  const fetchQueue = async () => {
    loadingQueue.value = true;
    try {
      const response = await api.get('/mc/queue');
      if (response.data.success) {
        const queue = response.data.data.queue;

        const onStage = queue.find(q => q.status === 'on_stage');
        if (onStage) {
          onStageInfo.value = {
            studentName: onStage.user.fullName,
            major: onStage.user.major,
            queueNumber: onStage.queueNumber,
            queueId: onStage.id
          };
        } else {
          onStageInfo.value = null;
        }

        waitingList.value = queue
          .filter(q => q.status === 'waiting' || q.status === 'ready' || q.status === 'holding')
          .map(q => ({
            id: q.id,
            studentName: q.user?.fullName,
            major: q.user?.major,
            seatNumber: q.user?.seatBookings?.[0]?.seatNumber || null,
            queueNumber: q.queueNumber,
            status: q.status
          }))
          .sort((a, b) => a.queueNumber - b.queueNumber);
      }
    } catch (error) {
      console.error('Error fetching procession queue:', error);
    } finally {
      loadingQueue.value = false;
    }
  };

  const uniqueMajors = computed(() => {
    return [...new Set(waitingList.value.map(s => s.major).filter(Boolean))].sort();
  });

  const displayedWaitingList = computed({
    get: () => {
      const sorted = [...waitingList.value].sort((a, b) => a.queueNumber - b.queueNumber);
      if (!filterMajor.value) return sorted;
      return sorted.filter(s => s.major === filterMajor.value);
    },
    set: (newVal) => {
      // Re-index all active procession queue numbers to prevent visual snapback
      const updatedVal = newVal.map((item, index) => ({
        ...item,
        queueNumber: index + 1
      }));

      if (!filterMajor.value) {
        waitingList.value = updatedVal;
        return;
      }

      const originalFilteredIndices = [];
      waitingList.value.forEach((item, index) => {
        if (item.major === filterMajor.value) {
          originalFilteredIndices.push(index);
        }
      });

      const updatedList = [...waitingList.value];
      for (let i = 0; i < originalFilteredIndices.length; i++) {
        updatedList[originalFilteredIndices[i]] = updatedVal[i];
      }

      // Re-sort the whole queue array consecutively so visual matches db
      updatedList.sort((a, b) => a.queueNumber - b.queueNumber).forEach((item, idx) => {
        item.queueNumber = idx + 1;
      });

      waitingList.value = updatedList;
    }
  });

  const onQueueReorder = () => {
    const orderedIds = waitingList.value.map(s => s.id);
    api.patch('/mc/queue/reorder', { orderedIds }).catch((error) => {
      console.error('Failed to update queue order', error);
      fetchQueue();
    });
  };

  // Initial Fetch Recent Check-ins
  const fetchRecentCheckins = async () => {
    loadingCheckins.value = true;
    try {
      const response = await api.get('/mc/checked-in');
      if (response.data.success && response.data.data.students) {
        const students = response.data.data.students;
        recentCheckins.value = students.reverse().slice(0, 20).map(s => ({
          id: s.ticketId,
          studentName: s.fullName,
          major: s.major,
          seatNumber: s.seatNumber,
          timestamp: s.scannedAt
        }));
      }
    } catch (error) {
      console.error('Error fetching recent check-ins:', error);
    } finally {
      loadingCheckins.value = false;
    }
  };

  // Deduplication: Track recently processed ticket scan event IDs to prevent duplicates
  // This handles cases where multiple socket connections exist in the 'ceremony' room
  const recentlyProcessedScans = new Set();

  const initListeners = () => {
    fetchQueue();
    fetchRecentCheckins();

    let backendUrl = import.meta.env.VITE_API_URL || 'http://127.0.0.1:5000';
    if (backendUrl === '/api') backendUrl = 'http://127.0.0.1:5000';
    else backendUrl = backendUrl.replace('/api', '');

    socket = io(backendUrl, { 
      transports: ['websocket', 'polling'],
      auth: { token: useAuthStore().token }
    });

    socket.on('connect', () => {
      ceremonyConnected.value = true;
      const user = JSON.parse(localStorage.getItem('user') || '{}');
      socket.emit('join', { userId: user.id, role: 'staff' });
      socket.emit('ceremony:join', { role: 'staff', name: user.fullName || 'Staff' });
    });

    socket.on('disconnect', () => { ceremonyConnected.value = false; });

    socket.on('ceremony:student_updated', (data) => {
      console.log('[Staff/Monitor] Received ceremony:student_updated via Socket:', data);
      if (data.status === 'on_stage') {
        onStageInfo.value = data;
      } else if (data.status === 'completed' && onStageInfo.value?.queueId === data.queueId) {
        onStageInfo.value = null;
      }

      if (data.status === 'waiting' || data.status === 'ready' || data.status === 'holding') {
        const existingIdx = waitingList.value.findIndex(item => item.id === data.queueId);
        if (existingIdx !== -1) {
          waitingList.value[existingIdx].status = data.status;
        } else {
          waitingList.value.push({
            id: data.queueId,
            studentName: data.studentName,
            major: data.major,
            seatNumber: data.seatNumber || null,
            queueNumber: data.queueNumber,
            status: data.status
          });
          waitingList.value.sort((a, b) => a.queueNumber - b.queueNumber);
        }
      } else {
        waitingList.value = waitingList.value.filter(item => item.id !== data.queueId);
      }

      activityLog.value.unshift({ ...data, updatedAt: data.updatedAt || new Date() });
      if (activityLog.value.length > 30) activityLog.value.pop();
    });

    socket.on('ceremony:ticket_scanned', (data) => {
      console.log('[Staff/Monitor] Received ceremony:ticket_scanned via Socket:', data);
      
      // Deduplication: Create a unique key from the ticket scan data
      const dedupeKey = `${data.id || ''}_${data.studentName || ''}_${data.seatNumber || ''}`;
      if (recentlyProcessedScans.has(dedupeKey)) {
        console.log('[Staff/Monitor] Duplicate ticket_scanned event ignored:', dedupeKey);
        return;
      }
      
      // Mark as processed and auto-expire after 5 seconds
      recentlyProcessedScans.add(dedupeKey);
      setTimeout(() => recentlyProcessedScans.delete(dedupeKey), 5000);
      
      recentCheckins.value.unshift({ ...data, timestamp: data.timestamp || new Date() });
      if (recentCheckins.value.length > 20) recentCheckins.value.pop();
    });

    socket.on('ceremony:queue_reordered', (data) => {
      console.log('[Staff/Monitor] Received ceremony:queue_reordered via Socket:', data);
      fetchQueue();
    });

    return () => {
      if (socket) socket.disconnect();
    };
  };

  return {
    navigation,
    bottomNavigation,
    isFocusMode,
    ceremonyConnected,
    onStageInfo,
    recentCheckins,
    activityLog,
    waitingList,
    filterMajor,
    loadingQueue,
    loadingCheckins,
    formatTS,
    statusLabel,
    statusDot,
    statusBadge,
    fetchQueue,
    uniqueMajors,
    displayedWaitingList,
    onQueueReorder,
    initListeners
  };
}
