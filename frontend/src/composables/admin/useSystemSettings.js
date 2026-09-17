import { ref, computed, onMounted } from 'vue';
import api from '@/services/api';
import { useAuthStore } from '@/stores/auth';
import { useToast } from 'vue-toastification';
import { useConfirmDialog } from '@/composables/common/useConfirmDialog';

export function useSystemSettings() {
  const toast = useToast();
  const { confirm } = useConfirmDialog();
  const authStore = useAuthStore();
  const currentCampus = computed(() => authStore.user?.campus || 'HCM');

  const loading = ref(false);
  const saving = ref(false);

  const settings = ref({
    systemName: 'FPT Greenwich Graduation Ceremony',
    adminEmail: 'admin@fpt.edu.vn',
    systemDescription: 'Official graduation ceremony registration and management system',
    ceremonyDate: '',
    ceremonyTime: '',
    ceremonyLocation: '',
    ceremonyMapLink: '',
    registrationDeadline: '',
    maxGuests: 2,
    venueCapacity: 500,
    isRegistrationOpen: true,
    gownCollectionStart: '',
    gownCollectionEnd: '',
    gownCollectionLocation: '',
    gownCollectionMapLink: '',
    rehearsalDate: '',
    rehearsalLocation: '',
    rehearsalMapLink: '',
    gownSizes: ['S', 'M', 'L', 'XL'],
    emailNotifications: true,
    smsNotifications: false,
    autoApprove: false,
    sessionTimeout: 30,
    maxLoginAttempts: 5,
    require2FA: false
  });

  const toDateStr = (dateVal) => {
    if (!dateVal) return '';
    try {
      const d = new Date(dateVal);
      if (isNaN(d.getTime())) return '';
      return d.toISOString().split('T')[0];
    } catch { return ''; }
  };

  const toTimeStr = (dateVal) => {
    if (!dateVal) return '';
    try {
      const d = new Date(dateVal);
      if (isNaN(d.getTime())) return '';
      return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
    } catch { return ''; }
  };

  const loadSettings = async () => {
    loading.value = true;
    try {
      const response = await api.get(`/settings/${currentCampus.value}`);
      const data = response.data.data;
      if (data) {
        settings.value.ceremonyDate = toDateStr(data.ceremonyDate);
        settings.value.ceremonyTime = toTimeStr(data.ceremonyDate);
        settings.value.ceremonyLocation = data.ceremonyLocation || '';
        settings.value.ceremonyMapLink = data.ceremonyMapLink || '';
        settings.value.registrationDeadline = toDateStr(data.registrationDeadline);
        settings.value.maxGuests = data.maxGuestPerStudent || 2;
        settings.value.venueCapacity = data.venueCapacity || 500;
        settings.value.isRegistrationOpen = data.isRegistrationOpen ?? true;
        settings.value.gownCollectionStart = toDateStr(data.gownCollectionStartDate);
        settings.value.gownCollectionEnd = toDateStr(data.gownCollectionEndDate);
        settings.value.gownCollectionLocation = data.gownCollectionLocation || '';
        settings.value.gownCollectionMapLink = data.gownCollectionMapLink || '';
        settings.value.rehearsalDate = toDateStr(data.rehearsalDate);
        settings.value.rehearsalLocation = data.rehearsalLocation || '';
        settings.value.rehearsalMapLink = data.rehearsalMapLink || '';
      }
    } catch (error) {
      console.error('Error loading settings:', error);
      toast.error('Failed to load system settings');
    } finally {
      loading.value = false;
    }
  };

  const saveSettings = async () => {
    saving.value = true;
    try {
      const ceremonyDateTime = settings.value.ceremonyDate && settings.value.ceremonyTime
        ? `${settings.value.ceremonyDate}T${settings.value.ceremonyTime}`
        : settings.value.ceremonyDate
          ? `${settings.value.ceremonyDate}T09:00`
          : undefined;

      const payload = {
        ceremonyDate: ceremonyDateTime,
        ceremonyLocation: settings.value.ceremonyLocation,
        ceremonyMapLink: settings.value.ceremonyMapLink,
        registrationDeadline: settings.value.registrationDeadline ? `${settings.value.registrationDeadline}T17:00` : undefined,
        maxGuestPerStudent: settings.value.maxGuests,
        venueCapacity: settings.value.venueCapacity,
        isRegistrationOpen: settings.value.isRegistrationOpen,
        gownCollectionStartDate: settings.value.gownCollectionStart ? `${settings.value.gownCollectionStart}T09:00` : undefined,
        gownCollectionEndDate: settings.value.gownCollectionEnd ? `${settings.value.gownCollectionEnd}T17:00` : undefined,
        gownCollectionLocation: settings.value.gownCollectionLocation,
        gownCollectionMapLink: settings.value.gownCollectionMapLink,
        rehearsalDate: settings.value.rehearsalDate ? `${settings.value.rehearsalDate}T09:00` : undefined,
        rehearsalLocation: settings.value.rehearsalLocation,
        rehearsalMapLink: settings.value.rehearsalMapLink,
      };

      await api.put(`/settings/${currentCampus.value}`, payload);
      toast.success(`Cài đặt cơ sở ${currentCampus.value} đã lưu thành công!`);
    } catch (error) {
      console.error('Error saving settings:', error);
      toast.error('Failed to save settings: ' + (error.response?.data?.message || error.message));
    } finally {
      saving.value = false;
    }
  };

  const resetSettings = async () => {
    const confirmed = await confirm({
      title: 'Reload Settings?',
      message: 'This will discard unsaved changes and reload from server.',
      confirmLabel: 'Reload',
      variant: 'warning'
    });
    if (confirmed) {
      loadSettings();
    }
  };

  onMounted(() => {
    loadSettings();
  });

  return {
    loading,
    saving,
    settings,
    currentCampus,
    loadSettings,
    saveSettings,
    resetSettings
  };
}
