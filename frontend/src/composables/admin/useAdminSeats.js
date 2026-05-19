import { ref, computed, onMounted } from 'vue';
import api from '@/services/api';
import { useToast } from 'vue-toastification';
import { useConfirmDialog } from '@/composables/common/useConfirmDialog';

export function useAdminSeats() {
  const toast = useToast();
  const { confirm } = useConfirmDialog();

  const seatBookings = ref([]);
  const loading = ref(true);
  const venueCapacity = ref(500);
  const selectedSeat = ref(null);
  const zoom = ref(1);

  const zoomIn = () => { zoom.value = Math.min(zoom.value + 0.15, 2); };
  const zoomOut = () => { zoom.value = Math.max(zoom.value - 0.15, 0.4); };
  const resetZoom = () => { zoom.value = 1; };

  const fetchSeatData = async () => {
    loading.value = true;
    try {
      const [bookingsRes, settingsRes] = await Promise.all([
        api.get('/seats/all'),
        api.get('/settings')
      ]);
      seatBookings.value = bookingsRes.data.data?.bookings || bookingsRes.data.data || [];
      venueCapacity.value = settingsRes.data.data?.venueCapacity || 500;
    } catch (error) {
      console.error('Error fetching seat data:', error);
      toast.error('Failed to load seat layout');
      seatBookings.value = [];
    } finally {
      loading.value = false;
    }
  };

  const sections = computed(() => {
    const sectionMap = {};
    seatBookings.value.forEach(booking => {
      const sectionName = booking.seatSection || 'General';
      if (!sectionMap[sectionName]) {
        sectionMap[sectionName] = [];
      }
      sectionMap[sectionName].push({
        id: booking.id,
        number: booking.seatNumber,
        status: booking.status === 'cancelled' ? 'available' : 'booked',
        guestName: booking.guestName,
        studentName: booking.user?.fullName
      });
    });

    return Object.entries(sectionMap).map(([name, seats]) => ({
      name: `Section ${name}`,
      columns: Math.min(Math.max(seats.length, 5), 15),
      seats
    }));
  });

  const recentAssignments = computed(() => {
    return seatBookings.value
      .filter(b => b.status !== 'cancelled')
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
      .slice(0, 20)
      .map(b => ({
        id: b.id,
        seatNumber: b.seatNumber,
        guestName: b.guestName || 'Student Seat',
        studentName: b.user?.fullName || 'Unknown',
        studentId: b.user?.studentId || 'N/A',
        assignedAt: new Date(b.createdAt).toLocaleString('en-GB')
      }));
  });

  const totalSeats = computed(() => venueCapacity.value);
  const bookedSeats = computed(() => seatBookings.value.filter(s => s.status !== 'cancelled').length);
  const availableSeats = computed(() => venueCapacity.value - bookedSeats.value);
  const occupancyRate = computed(() => {
    if (totalSeats.value === 0) return 0;
    return Math.round((bookedSeats.value / totalSeats.value) * 100);
  });

  const selectSeat = (seat) => {
    if (seat.status === 'booked') return;
    selectedSeat.value = selectedSeat.value?.id === seat.id ? null : seat;
  };

  const unassignSeat = async (assignment) => {
    const confirmed = await confirm({
      title: 'Unassign Seat?',
      message: `Unassign seat ${assignment.seatNumber}? The student will lose their reservation.`,
      confirmLabel: 'Unassign',
      variant: 'warning'
    });
    if (confirmed) {
      try {
        await api.delete(`/seats/${assignment.id}`);
        toast.success('Seat unassigned successfully');
        await fetchSeatData();
      } catch (error) {
        console.error('Error unassigning seat:', error);
        toast.error('Failed to unassign seat');
      }
    }
  };

  onMounted(() => { fetchSeatData(); });

  return {
    seatBookings,
    loading,
    venueCapacity,
    selectedSeat,
    zoom,
    zoomIn,
    zoomOut,
    resetZoom,
    fetchSeatData,
    sections,
    recentAssignments,
    totalSeats,
    bookedSeats,
    availableSeats,
    occupancyRate,
    selectSeat,
    unassignSeat
  };
}
