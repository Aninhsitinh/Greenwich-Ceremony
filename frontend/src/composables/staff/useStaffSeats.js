import { ref, computed } from 'vue';
import api from '@/services/api';
import { io } from 'socket.io-client';
import { useI18n } from 'vue-i18n';
import { useAuthStore } from '@/stores/auth';

const PARENT_SECTIONS = new Set(['L1', 'L2', 'R1', 'R2']);
const isParentSeatId = (seatId) => {
  if (!seatId || !seatId.includes('-')) return false;
  return PARENT_SECTIONS.has(seatId.split('-')[0].toUpperCase());
};

export function useStaffSeats() {
  const { t } = useI18n();

  const bookedSeats = ref([]);
  const totalCapacity = ref(872);
  const isLoading = ref(false);
  const zoom = ref(0.75);
  const selectedSeat = ref(null);
  const notification = ref(null);
  const isConnected = ref(false);

  // Assign Seats Modal
  const showAssignModal = ref(false);
  const assignSearch = ref('');
  const assignTarget = ref(null);
  const assigningSeats = ref(false);
  let suppressSelfSeatSocketBanner = false;
  const assignForm = ref({ studentSeat: '', parent1Seat: '', parent2Seat: '' });
  const allStudents = ref([]);

  const filteredStudents = computed(() => {
    if (!assignSearch.value.trim()) return [];
    const q = assignSearch.value.toLowerCase();
    return allStudents.value.filter(s =>
      s.fullName?.toLowerCase().includes(q) ||
      s.studentId?.toLowerCase().includes(q) ||
      s.major?.toLowerCase().includes(q)
    );
  });

  const openAssignModal = async (prefilledSeat = null) => {
    showAssignModal.value = true;
    assignSearch.value = '';
    assignTarget.value = null;
    assignForm.value = { studentSeat: '', parent1Seat: '', parent2Seat: '' };
    
    if (prefilledSeat) {
      if (isParentSeatId(prefilledSeat)) {
        assignForm.value.parent1Seat = prefilledSeat;
      } else {
        assignForm.value.studentSeat = prefilledSeat;
      }
    }
    // Load student list
    try {
      const res = await api.get('/staff/students?limit=1000');
      if (res.data.success) {
        allStudents.value = res.data.data.students || [];
      }
    } catch (_) {
      // Fallback: use booked seats if API fails
      const seen = new Set();
      allStudents.value = bookedSeats.value
        .filter(b => b.seatType === 'student' && b.user)
        .map(b => ({
          id: b.user.id || b.userId,
          fullName: b.occupant,
          studentId: b.studentId,
          major: b.major,
          isPaid: b.isPaid
        }))
        .filter(s => {
          if (seen.has(s.id)) return false;
          seen.add(s.id);
          return true;
        });
    }
  };

  const closeAssignModal = () => { showAssignModal.value = false; };

  const selectAssignStudent = async (student) => {
    assignSearch.value = '';
    // Load full info
    try {
      const res = await api.get(`/seats/student-info/${student.id}`);
      if (res.data.success) {
        assignTarget.value = res.data.data;
        // Pre-fill existing seats only if not already filled by map click
        if (!assignForm.value.studentSeat) assignForm.value.studentSeat = res.data.data.studentSeat?.seatNumber || '';
        if (!assignForm.value.parent1Seat) assignForm.value.parent1Seat = res.data.data.parentSeats?.[0]?.seatNumber || '';
        if (!assignForm.value.parent2Seat) assignForm.value.parent2Seat = res.data.data.parentSeats?.[1]?.seatNumber || '';
      }
    } catch (_) {
      assignTarget.value = { ...student };
    }
  };

  const submitAssign = async () => {
    if (!assignTarget.value) return;
    assigningSeats.value = true;
    try {
      const payload = {
        userId: assignTarget.value.id,
        ...(assignForm.value.studentSeat?.trim() ? { studentSeatNumber: assignForm.value.studentSeat.trim() } : {}),
        ...(assignForm.value.parent1Seat?.trim() ? { parentSeat1Number: assignForm.value.parent1Seat.trim() } : {}),
        ...(assignForm.value.parent2Seat?.trim() ? { parentSeat2Number: assignForm.value.parent2Seat.trim() } : {}),
      };
      suppressSelfSeatSocketBanner = true;
      setTimeout(() => { suppressSelfSeatSocketBanner = false; }, 2000);
      await api.post('/seats/staff-assign', payload);
      showNotification('success', `✓ ${t('staff.seats_assigned_success_for', 'Seats assigned successfully for')} ${assignTarget.value.fullName}`);
      closeAssignModal();
      await refreshData();
    } catch (err) {
      suppressSelfSeatSocketBanner = false;
      showNotification('error', err.response?.data?.message || t('staff.assignment_failed', 'Assignment failed.'));
    } finally {
      assigningSeats.value = false;
    }
  };

  // Drag-to-pan (map scrolling)
  const scrollContainer = ref(null);
  const isPanning = ref(false);
  const panStart = ref({ x: 0, y: 0, sl: 0, st: 0 });

  const startDrag = (e) => {
    if (e.target.closest('[draggable="true"]')) return;
    isPanning.value = true;
    panStart.value = { x: e.clientX, y: e.clientY, sl: scrollContainer.value.scrollLeft, st: scrollContainer.value.scrollTop };
  };
  const stopDrag = () => { isPanning.value = false; };
  const doDrag = (e) => {
    if (!isPanning.value) return;
    e.preventDefault();
    scrollContainer.value.scrollLeft = panStart.value.sl - (e.clientX - panStart.value.x);
    scrollContainer.value.scrollTop = panStart.value.st - (e.clientY - panStart.value.y);
  };

  // Drag-and-Drop (seat reassignment)
  const draggingBooking = ref(null); // { bookingId, sourceSeatId }
  const dragOverSeatId = ref(null);

  const onDragStart = (seat, e) => {
    if (!seat.booking) return;
    draggingBooking.value = { bookingId: seat.booking.id, sourceSeatId: seat.id };
    e.dataTransfer.effectAllowed = 'move';
  };
  const onDragEnd = () => { dragOverSeatId.value = null; };
  const onDragOver = (seat, e) => {
    if (!draggingBooking.value) return;
    dragOverSeatId.value = seat.id;
    e.dataTransfer.dropEffect = 'move';
  };
  const onDragLeave = (seat) => {
    if (dragOverSeatId.value === seat.id) dragOverSeatId.value = null;
  };

  const onDrop = async (targetSeat, e) => {
    e.preventDefault();
    dragOverSeatId.value = null;
    if (!draggingBooking.value || draggingBooking.value.sourceSeatId === targetSeat.id) {
      draggingBooking.value = null;
      return;
    }

    const { bookingId, sourceSeatId } = draggingBooking.value;
    draggingBooking.value = null;

    // Validate: parent seat → only drag to parent zone and vice versa
    const sourceBooking = bookedSeats.value.find(b => b.seatNumber === sourceSeatId);
    if (!sourceBooking) return;

    const targetIsParent = isParentSeatId(targetSeat.id);
    if (sourceBooking.seatType === 'student' && targetIsParent) {
      showNotification('error', t('staff.seat_error_student_to_parent', 'Cannot move student seat to parent zone (L-Outer/L-Inner/R-Inner/R-Outer).'));
      return;
    }
    if (sourceBooking.seatType === 'guest' && !targetIsParent) {
      showNotification('error', t('staff.seat_error_parent_not_in_zone', 'Parent seat must remain in parent zone (L-Outer/L-Inner/R-Inner/R-Outer).'));
      return;
    }

    try {
      suppressSelfSeatSocketBanner = true;
      setTimeout(() => { suppressSelfSeatSocketBanner = false; }, 2000);
      await api.patch(`/seats/${bookingId}/drag-move`, { targetSeatNumber: targetSeat.id });
      showNotification('success', `${t('staff.moved_seat', 'Moved')} ${sourceSeatId} → ${targetSeat.id}`);
      await refreshData();
    } catch (err) {
      suppressSelfSeatSocketBanner = false;
      showNotification('error', err.response?.data?.message || t('staff.move_failed', 'Move failed.'));
    }
  };

  // Constants: parent sections = L1,L2,R1,R2; student = CL,CR
  const studentCount = computed(() => bookedSeats.value.filter(b => b.seatType === 'student').length);
  const parentCount = computed(() => bookedSeats.value.filter(b => b.seatType === 'guest').length);
  const availableCount = computed(() => totalCapacity.value - bookedSeats.value.length);

  // O(1) Dictionary Lookup Map for Booked Seats
  const bookedSeatsMap = computed(() => {
    const map = {};
    for (let i = 0; i < bookedSeats.value.length; i++) {
      const b = bookedSeats.value[i];
      if (b && b.seatNumber) {
        map[b.seatNumber] = b;
      }
    }
    return map;
  });

  // Hall sections
  const hallSections = computed(() => {
    const makeSection = (prefix, rows, cols, label) => {
      const rowLabels = 'ABCDEFGHIJKLMNOPQRST'.split('').slice(0, rows);
      return {
        label,
        rows: rowLabels.map(r => ({
          label: r,
          seats: Array.from({ length: cols }, (_, c) => {
            const id = `${prefix}${r}${c + 1}`;
            // Use O(1) direct dictionary lookup
            const booking = bookedSeatsMap.value[id] || null;
            const isParentZone = isParentSeatId(id);
            
            // Pre-calculate base CSS classes for this seat to bypass dynamic rendering overhead in template loop
            const baseClass = 'w-[14px] h-[14px] rounded-[2px] transition-all duration-100 flex-shrink-0 border ';
            let computedClass = baseClass;
            if (isParentZone) {
              if (booking) computedClass += 'bg-purple-500 border-purple-600 cursor-grab';
              else computedClass += 'bg-purple-100 dark:bg-purple-900/30 border-purple-300 dark:border-purple-700 cursor-default';
            } else if (booking?.seatType === 'student') {
              computedClass += 'bg-indigo-500 border-indigo-600 cursor-grab';
            } else if (!booking) {
              computedClass += 'bg-white dark:bg-gray-700 border-gray-300 dark:border-gray-500 cursor-default hover:bg-emerald-50';
            } else {
              computedClass += 'bg-gray-400 dark:bg-gray-500 border-gray-400 dark:border-gray-500 cursor-default';
            }

            return { id, booking, isParentZone, row: r, col: c + 1, baseClass, class: computedClass };
          })
        }))
      };
    };
    return [
      makeSection('L1-', 10, 14, 'L-Outer'),
      makeSection('L2-', 10, 14, 'L-Inner'),
      makeSection('CL-', 12, 13, 'C-Left'),
      makeSection('CR-', 12, 13, 'C-Right'),
      makeSection('R1-', 10, 14, 'R-Inner'),
      makeSection('R2-', 10, 14, 'R-Outer'),
    ];
  });

  // Seat styling (fallback for active drag-over seat or local state transitions)
  const getSeatClass = (seat) => {
    if (seat.id === dragOverSeatId.value) {
      return seat.baseClass + 'bg-amber-300 border-amber-400 scale-125 z-10';
    }
    return seat.class;
  };

  const getSeatTitle = (seat) => {
    if (!seat.booking) return seat.isParentZone ? `${seat.id} — ${t('staff.parent_zone_empty', 'Parent zone (empty)')}` : `${seat.id} — ${t('staff.seat_available', 'Available')}`;
    return `${seat.id} — ${seat.booking.occupant} (${seat.booking.seatType})`;
  };

  const openSeatModal = (seat) => { selectedSeat.value = seat; };
  const closeModal = () => { selectedSeat.value = null; };

  const showNotification = (type, message) => {
    notification.value = { type, message };
    setTimeout(() => { notification.value = null; }, 4000);
  };

  // Smart Seat Suggestion
  const suggestNextAvailableSeats = (type, count = 1, ignoreSeats = []) => {
    const rowLabels = 'ABCDEFGHIJKLMNOPQRST'.split('');
    const foundSeats = [];
    
    let sections;
    let maxRows;
    if (type === 'student') {
      sections = [{ p: 'CL-', c: 13 }, { p: 'CR-', c: 13 }];
      maxRows = 12;
    } else {
      // Prioritize inner parent seats first (L2, R1) then outer (L1, R2) for better view
      sections = [{ p: 'L2-', c: 14 }, { p: 'R1-', c: 14 }, { p: 'L1-', c: 14 }, { p: 'R2-', c: 14 }];
      maxRows = 10;
    }

    for (let rIndex = 0; rIndex < maxRows; rIndex++) {
      for (const sec of sections) {
        for (let col = 1; col <= sec.c; col++) {
          const seatId = `${sec.p}${rowLabels[rIndex]}${col}`;
          if (!bookedSeatsMap.value[seatId] && !foundSeats.includes(seatId) && !ignoreSeats.includes(seatId)) {
            foundSeats.push(seatId);
            if (foundSeats.length === count) return foundSeats;
          }
        }
      }
    }
    return foundSeats;
  };

  const autoFillSeats = () => {
    if (!assignTarget.value) return;
    
    // Fill Student Seat
    if (!assignForm.value.studentSeat) {
      const suggestedStudent = suggestNextAvailableSeats('student', 1);
      if (suggestedStudent.length > 0) assignForm.value.studentSeat = suggestedStudent[0];
    }
    
    // Fill Parent Seats
    const parentCountNeeded = (assignTarget.value.parentName ? 1 : 0) + (assignTarget.value.parentName2 ? 1 : 0) || 1; // Default suggest 1 if no info
    const ignoreSeats = [];
    if (assignForm.value.parent1Seat) ignoreSeats.push(assignForm.value.parent1Seat);
    if (assignForm.value.parent2Seat) ignoreSeats.push(assignForm.value.parent2Seat);
    
    if (!assignForm.value.parent1Seat || (parentCountNeeded > 1 && !assignForm.value.parent2Seat)) {
      const needed = (!assignForm.value.parent1Seat ? 1 : 0) + (parentCountNeeded > 1 && !assignForm.value.parent2Seat ? 1 : 0);
      const suggestedParents = suggestNextAvailableSeats('parent', needed, ignoreSeats);
      
      let pIdx = 0;
      if (!assignForm.value.parent1Seat && suggestedParents[pIdx]) {
        assignForm.value.parent1Seat = suggestedParents[pIdx++];
      }
      if (parentCountNeeded > 1 && !assignForm.value.parent2Seat && suggestedParents[pIdx]) {
        assignForm.value.parent2Seat = suggestedParents[pIdx];
      }
    }
    
    showNotification('success', t('staff.seat_view.auto_filled', 'Auto-filled next available seats!'));
  };

  const refreshData = async () => {
    isLoading.value = true;
    try {
      const res = await api.get('/seats');
      if (res.data.success) {
        bookedSeats.value = res.data.data.bookedSeats || [];
        totalCapacity.value = res.data.data.totalCapacity || 872;
      }
    } catch (e) { console.error(e); } finally { isLoading.value = false; }
  };

  // Socket.io Realtime
  let socket = null;
  const initSocket = () => {
    const BACKEND = import.meta.env.VITE_API_URL?.replace('/api', '') || 'http://localhost:5000';
    socket = io(BACKEND, { 
      transports: ['websocket', 'polling'],
      auth: { token: useAuthStore().token }
    });
    socket.on('connect', () => {
      isConnected.value = true;
      socket.emit('seats:join');
    });
    socket.on('disconnect', () => { isConnected.value = false; });
    socket.on('seats:updated', async (data) => {
      await refreshData();
      if (suppressSelfSeatSocketBanner) {
        suppressSelfSeatSocketBanner = false;
        return;
      }
      showNotification('success', `${t('staff.seats_updated', 'Seats updated:')} ${data.action || 'change'}`);
    });
  };

  const initListeners = () => {
    refreshData();
    initSocket();

    return () => {
      if (socket) {
        socket.emit('seats:leave');
        socket.disconnect();
      }
    };
  };

  return {
    bookedSeats,
    totalCapacity,
    isLoading,
    zoom,
    selectedSeat,
    notification,
    isConnected,
    showAssignModal,
    assignSearch,
    assignTarget,
    assigningSeats,
    assignForm,
    filteredStudents,
    openAssignModal,
    closeAssignModal,
    selectAssignStudent,
    submitAssign,
    scrollContainer,
    isPanning,
    startDrag,
    stopDrag,
    doDrag,
    onDragStart,
    onDragEnd,
    onDragOver,
    onDragLeave,
    onDrop,
    studentCount,
    parentCount,
    availableCount,
    hallSections,
    getSeatClass,
    getSeatTitle,
    openSeatModal,
    closeModal,
    refreshData,
    initListeners,
    autoFillSeats
  };
}
