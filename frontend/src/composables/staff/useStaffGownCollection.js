import { ref, computed } from 'vue';
import { useI18n } from 'vue-i18n';
import { useToast } from 'vue-toastification';
import { useAuthStore } from '@/stores/auth';
import api from '@/services/api';

export function useStaffGownCollection() {
  const { t } = useI18n();
  const toast = useToast();
  const authStore = useAuthStore();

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

  const loading = ref(true);
  const gownCollections = ref([]);
  const statistics = ref(null);
  const showStatusModal = ref(false);
  const selectedGownCollection = ref(null);
  const gownItems = ref([]);
  const gownSizes = ref([]);
  const checkedItems = ref({});

  const statusOptions = computed(() => [
    { value: 'pending', label: t('common.pending', 'Pending'), icon: 'schedule', class: 'bg-gray-100 text-gray-700 hover:bg-gray-200' },
    { value: 'scheduled', label: t('staff.scheduled', 'Scheduled'), icon: 'event', class: 'bg-blue-100 text-blue-700 hover:bg-blue-200' },
    { value: 'collected', label: t('common.collected', 'Collected'), icon: 'check_circle', class: 'bg-emerald-100 text-emerald-700 hover:bg-emerald-200' },
    { value: 'returned', label: t('staff.returned', 'Returned'), icon: 'keyboard_return', class: 'bg-purple-100 text-purple-700 hover:bg-purple-200' }
  ]);

  const statCards = computed(() => [
    { icon: 'inventory_2', value: statistics.value?.total || 0, label: t('staff.total_gowns', 'Total Gowns'), bg: 'bg-violet-100 dark:bg-violet-900/20', color: 'text-violet-600', gradient: 'bg-gradient-to-br from-violet-500 to-purple-500' },
    { icon: 'check_circle', value: statistics.value?.collected || 0, label: t('common.collected', 'Collected'), bg: 'bg-emerald-100 dark:bg-emerald-900/20', color: 'text-emerald-600', gradient: 'bg-gradient-to-br from-emerald-500 to-teal-500' },
    { icon: 'pending', value: statistics.value?.pending || 0, label: t('common.pending', 'Pending'), bg: 'bg-orange-100 dark:bg-orange-900/20', color: 'text-orange-600', gradient: 'bg-gradient-to-br from-orange-500 to-amber-500' },
    { icon: 'event', value: statistics.value?.scheduled || 0, label: t('staff.scheduled', 'Scheduled'), bg: 'bg-blue-100 dark:bg-blue-900/20', color: 'text-blue-600', gradient: 'bg-gradient-to-br from-blue-500 to-cyan-500' },
    { icon: 'percent', value: `${statistics.value?.collectionRate || 0}%`, label: t('staff.collection_rate', 'Collection Rate'), bg: 'bg-fuchsia-100 dark:bg-fuchsia-900/20', color: 'text-fuchsia-600', gradient: 'bg-gradient-to-br from-fuchsia-500 to-pink-500' }
  ]);

  const loadGownCollectionData = async () => {
    loading.value = true;
    try {
      const campus = authStore.user?.campus || 'HCM';
      const [collectionRes, settingsRes] = await Promise.all([
        api.get('/staff/gown-collection'),
        api.get(`/settings/${campus}`).catch(() => null)
      ]);

      if (collectionRes.data.success) {
        gownCollections.value = collectionRes.data.data.gownCollections;
        statistics.value = collectionRes.data.data.statistics;
      }
      
      if (settingsRes?.data?.success && settingsRes.data.data.gownItems) {
        gownItems.value = settingsRes.data.data.gownItems;
      } else {
        gownItems.value = [
          { id: 'gown', name: 'Gown' },
          { id: 'hat', name: 'Hat' },
          { id: 'sash', name: 'Sash' }
        ];
      }
      
      if (settingsRes?.data?.success && settingsRes.data.data.gownSizes) {
        gownSizes.value = settingsRes.data.data.gownSizes;
      } else {
        gownSizes.value = [
          { id: '1', name: 'S', height: '150 - 159 cm', weight: '40 - 52 kg', length: '105 cm', chest: '110 cm' },
          { id: '2', name: 'M', height: '160 - 169 cm', weight: '53 - 65 kg', length: '112 cm', chest: '116 cm' },
          { id: '3', name: 'L', height: '170 - 179 cm', weight: '66 - 78 kg', length: '120 cm', chest: '122 cm' },
          { id: '4', name: 'XL', height: '180 - 189 cm', weight: '79 - 90 kg', length: '127 cm', chest: '128 cm' }
        ];
      }
    } catch (error) {
      console.error('Error loading gown collection data:', error);
    } finally {
      loading.value = false;
    }
  };

  const getInitials = (name) => {
    if (!name) return '?';
    return name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);
  };

  const getStatusClass = (status) => {
    const classes = {
      pending: 'bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300',
      scheduled: 'bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300',
      collected: 'bg-emerald-100 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-300',
      returned: 'bg-purple-100 dark:bg-purple-900/30 text-purple-700 dark:text-purple-300'
    };
    return classes[status] || classes.pending;
  };

  const getStatusLabel = (status) => {
    const labels = { pending: `⏳ ${t('common.pending', 'Pending')}`, scheduled: `📅 ${t('staff.scheduled', 'Scheduled')}`, collected: `✅ ${t('common.collected', 'Collected')}`, returned: `🔄 ${t('staff.returned', 'Returned')}` };
    return labels[status] || status;
  };

  const changeStatus = (gownCollection) => {
    selectedGownCollection.value = gownCollection;
    showStatusModal.value = true;
    
    // Reset checked items when modal opens
    checkedItems.value = {};
    if (gownItems.value) {
      gownItems.value.forEach(item => {
        checkedItems.value[item.id] = false;
      });
    }
  };

  const allItemsChecked = computed(() => {
    if (!gownItems.value || gownItems.value.length === 0) return true;
    return gownItems.value.every(item => checkedItems.value[item.id]);
  });

  const getSizeName = (sizeId) => {
    if (!gownSizes.value || gownSizes.value.length === 0) return sizeId;
    const sizeObj = gownSizes.value.find(s => s.id === sizeId);
    return sizeObj ? sizeObj.name : sizeId;
  };

  const updateStatus = async (newStatus) => {
    try {
      const response = await api.patch(`/staff/gown-collection/${selectedGownCollection.value.id}`, { status: newStatus });
      if (response.data.success) {
        showStatusModal.value = false;
        await loadGownCollectionData();
      }
    } catch (error) {
      console.error('Error updating gown status:', error);
      toast.error(t('staff.failed_update_status', 'Failed to update status'));
    }
  };

  const searchQuery = ref('');
  const filterStatus = ref('');
  const filterSize = ref('');

  const filteredGownCollections = computed(() => {
    let filtered = gownCollections.value;
    
    if (filterStatus.value) {
      filtered = filtered.filter(gc => gc.status === filterStatus.value);
    }

    if (filterSize.value) {
      filtered = filtered.filter(gc => gc.size === filterSize.value);
    }
    
    if (searchQuery.value) {
      const query = searchQuery.value.toLowerCase();
      filtered = filtered.filter(gc => {
        const name = gc.userId?.fullName?.toLowerCase() || '';
        const studentId = gc.userId?.studentId?.toLowerCase() || '';
        return name.includes(query) || studentId.includes(query);
      });
    }
    
    return filtered;
  });

  return {
    navigation, bottomNavigation,
    loading, gownCollections, statistics,
    showStatusModal, selectedGownCollection,
    statusOptions, statCards,
    searchQuery, filterStatus, filterSize, filteredGownCollections,
    loadGownCollectionData, getInitials, getStatusClass, getStatusLabel, getSizeName,
    changeStatus, updateStatus,
    gownItems, gownSizes, checkedItems, allItemsChecked
  };
}
