import { ref, computed, onMounted, onUnmounted } from 'vue';
import api from '@/services/api';

export function useCeremonyControl() {
  const queue = ref([]);
  const filterMajor = ref('');
  const toastMsg = ref('');
  let toastTimeout = null;
  let socket = null;

  const waitingList = computed({
    get: () => queue.value.filter(q => q.status === 'waiting').sort((a, b) => a.queueNumber - b.queueNumber),
    set: (val) => {
      const updatedVal = val.map((item, index) => ({ ...item, queueNumber: index + 1 }));
      const otherStatus = queue.value.filter(q => q.status !== 'waiting');
      queue.value = [...otherStatus, ...updatedVal];
    }
  });

  const readyList = computed({
    get: () => queue.value.filter(q => q.status === 'ready').sort((a, b) => a.queueNumber - b.queueNumber),
    set: (val) => {
      const updatedVal = val.map((item, index) => ({ ...item, queueNumber: index + 1 }));
      const otherStatus = queue.value.filter(q => q.status !== 'ready');
      queue.value = [...otherStatus, ...updatedVal];
    }
  });

  const holdingList = computed({
    get: () => queue.value.filter(q => q.status === 'holding').sort((a, b) => a.queueNumber - b.queueNumber),
    set: (val) => {
      const updatedVal = val.map((item, index) => ({ ...item, queueNumber: index + 1 }));
      const otherStatus = queue.value.filter(q => q.status !== 'holding');
      queue.value = [...otherStatus, ...updatedVal];
    }
  });

  const onStageStudent = computed(() => queue.value.find(q => q.status === 'on_stage'));
  const completedList = computed(() => queue.value.filter(q => q.status === 'completed').slice(0, 20));
  const majors = computed(() => [...new Set(queue.value.map(q => q.major).filter(Boolean))]);

  const fetchQueue = async () => {
    try {
      const params = {};
      if (filterMajor.value) params.major = filterMajor.value;
      const res = await api.get('/mc/queue', { params });
      if (res.data.success) queue.value = res.data.data.queue;
    } catch (e) { /* silent */ }
  };

  const updateStatus = (item, newStatus) => {
    // 1. Save original state for rollback
    const originalQueue = JSON.parse(JSON.stringify(queue.value));
    const idx = queue.value.findIndex(q => q.id === item.id);
    
    // 2. Optimistic Update (Zero Latency UI)
    if (idx !== -1) {
      if (newStatus === 'on_stage') {
        const currentOnStageIdx = queue.value.findIndex(q => q.status === 'on_stage');
        if (currentOnStageIdx !== -1 && currentOnStageIdx !== idx) {
          queue.value[currentOnStageIdx].status = 'completed';
          queue.value[currentOnStageIdx].completedTime = new Date();
        }
      }
      
      queue.value[idx] = {
        ...queue.value[idx], status: newStatus,
        callTime: newStatus === 'on_stage' ? new Date() : queue.value[idx].callTime,
        completedTime: newStatus === 'completed' ? new Date() : queue.value[idx].completedTime
      };
    }

    // 3. Fire API asynchronously (Non-blocking)
    api.patch(`/mc/queue/${item.id}/status`, { status: newStatus })
      .catch((e) => {
        queue.value = originalQueue;
        showToast('⚠️ Network error, reverted changes');
      });
  };

  const onQueueReorder = () => {
    const allOrdered = [...waitingList.value, ...readyList.value, ...holdingList.value];
    allOrdered.forEach((item, index) => { item.queueNumber = index + 1; });
    const orderedIds = allOrdered.map(q => q.id);
    
    if (!orderedIds || orderedIds.length === 0) return; // Prevent 400 Bad Request
    
    api.patch('/mc/queue/reorder', { orderedIds }).catch(() => {
      showToast('⚠️ Failed to save queue order');
      fetchQueue();
    });
  };

  const sortQueueBySeat = async () => {
    try {
      const res = await api.post('/mc/queue/sort');
      if (res.data.success) {
        showToast('Queue sorted by seat successfully');
        await fetchQueue();
      }
    } catch (e) {
      showToast('Failed to sort queue');
    }
  };

  const statusLabel = (s) => ({ waiting: 'Waiting', ready: 'Ready', on_stage: 'On Stage', completed: 'Completed', holding: 'Holding' }[s] || s);
  const formatTime = (ts) => { if (!ts) return '–'; return new Date(ts).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit', second: '2-digit' }); };
  const showToast = (msg) => { toastMsg.value = msg; clearTimeout(toastTimeout); toastTimeout = setTimeout(() => { toastMsg.value = ''; }, 3000); };

  const initSocket = () => {
    const waitForSocket = setInterval(() => {
      socket = window._ceremonySocket;
      if (socket) {
        clearInterval(waitForSocket);
        socket.on('ceremony:student_updated', (data) => {
          const idx = queue.value.findIndex(q => q.id === data.queueId);
          if (idx !== -1) {
            queue.value[idx] = {
              ...queue.value[idx],
              status: data.status,
              callTime: data.callTime,
              completedTime: data.completedTime,
              user: { ...queue.value[idx].user, profilePhoto: data.profilePhoto }
            };
          }
          showToast(`🔄 ${data.studentName} → ${statusLabel(data.status)} (by ${data.updatedBy})`);
        });
        socket.on('ceremony:ticket_scanned', () => { fetchQueue(); });
        socket.on('ceremony:queue_updated', () => { fetchQueue(); });
        socket.on('ceremony:queue_reordered', () => { fetchQueue(); });
      }
    }, 300);
  };

  const cleanupSocket = () => {
    clearTimeout(toastTimeout);
    if (socket) {
      socket.off('ceremony:student_updated');
      socket.off('ceremony:ticket_scanned');
      socket.off('ceremony:queue_updated');
    }
  };

  return {
    queue, filterMajor, toastMsg,
    waitingList, readyList, holdingList,
    onStageStudent, completedList, majors,
    fetchQueue, updateStatus, onQueueReorder, sortQueueBySeat,
    statusLabel, formatTime, showToast,
    initSocket, cleanupSocket
  };
}
