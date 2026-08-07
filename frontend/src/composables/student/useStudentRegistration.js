import { ref, computed, onMounted, onUnmounted } from 'vue';
import { useRouter } from 'vue-router';
import { useI18n } from 'vue-i18n';
import { useAuthStore } from '@/stores/auth';
import { useConfirmDialog } from '@/composables/common/useConfirmDialog';
import api from '@/services/api';

export function useStudentRegistration() {
  const router = useRouter();
  const authStore = useAuthStore();
  const { t } = useI18n();
  const { confirm } = useConfirmDialog();

  const registration = ref(null);
  const settings = ref(null);
  const editing = ref(false);
  const loading = ref(false);
  const error = ref('');
  const successMessage = ref('');
  const isOnline = ref(navigator.onLine);

  const form = ref({
    specialNeeds: '',
    parentName: '',
    parentRelation: 'parent',
    parentName2: '',
    parentRelation2: 'parent',
    confirmed: true
  });

  const hasRegistration = computed(() => !!registration.value);

  const ceremonyYear = computed(() => {
    return settings.value?.ceremonyDate ? new Date(settings.value.ceremonyDate).getFullYear() : new Date().getFullYear();
  });

  const loadSettings = async () => {
    try {
      const response = await api.get('/settings');
      if (response.data.success) {
        settings.value = response.data.data;
      }
    } catch (err) {
      console.error('Error loading settings:', err);
    }
  };

  const loadRegistration = async () => {
    // Nạp cache trước để hiển thị biểu mẫu và trạng thái đăng ký lập tức
    const cachedReg = localStorage.getItem('offline_registration');
    if (cachedReg) {
      registration.value = JSON.parse(cachedReg);
      form.value = {
        specialNeeds: registration.value.specialNeeds || '',
        parentName: registration.value.parentName || '',
        parentRelation: registration.value.parentRelation || '',
        parentName2: registration.value.parentName2 || '',
        parentRelation2: registration.value.parentRelation2 || '',
        confirmed: true
      };
    }

    try {
      if (!isOnline.value) return;

      const response = await api.get('/registrations/me');
      if (response.data.success && response.data.data && response.data.data.registration) {
        registration.value = response.data.data.registration;
        localStorage.setItem('offline_registration', JSON.stringify(registration.value));
        form.value = {
          specialNeeds: registration.value.specialNeeds || '',
          parentName: registration.value.parentName || '',
          parentRelation: registration.value.parentRelation || '',
          parentName2: registration.value.parentName2 || '',
          parentRelation2: registration.value.parentRelation2 || '',
          confirmed: true
        };
      } else {
        registration.value = null;
        localStorage.removeItem('offline_registration');
        form.value = {
          specialNeeds: '',
          parentName: '',
          parentRelation: 'parent',
          parentName2: '',
          parentRelation2: 'parent',
          confirmed: true
        };
      }
    } catch (err) {
      if (err.response?.status === 404) {
        registration.value = null;
        localStorage.removeItem('offline_registration');
        form.value = {
          specialNeeds: '',
          parentName: '',
          parentRelation: 'parent',
          parentName2: '',
          parentRelation2: 'parent',
          confirmed: true
        };
      } else {
        console.error('Error loading registration:', err);
        error.value = 'Failed to load registration data';
        const cached = localStorage.getItem('offline_registration');
        if (cached) {
           registration.value = JSON.parse(cached);
        }
      }
    }
  };

  const submitRegistration = async () => {
    if (!form.value.confirmed) {
      error.value = 'Please confirm your attendance';
      return;
    }

    loading.value = true;
    error.value = '';
    successMessage.value = '';

    try {
      const data = {
        ceremonyDate: settings.value?.ceremonyDate || new Date().toISOString(),
        specialNeeds: form.value.specialNeeds,
        parentName: form.value.parentName || null,
        parentRelation: form.value.parentRelation || null,
        parentName2: form.value.parentName2 || null,
        parentRelation2: form.value.parentRelation2 || null,
        guestCount: [form.value.parentName, form.value.parentName2].filter(Boolean).length,
      };

      if (editing.value && registration.value?.id) {
        try {
          await api.put(`/registrations/${registration.value.id}`, data);
          successMessage.value = 'Registration updated successfully!';
          editing.value = false;
          await loadRegistration();
        } catch (putErr) {
          // If the old registration was deleted (404), create a new one instead
          if (putErr.response?.status === 404) {
            registration.value = null;
            localStorage.removeItem('offline_registration');
            await api.post('/registrations', data);
            await authStore.refreshUser();
            successMessage.value = 'Registration created successfully!';
            editing.value = false;
            await loadRegistration();
          } else {
            throw putErr;
          }
        }
      } else {
        await api.post('/registrations', data);
        await authStore.refreshUser();
        successMessage.value = 'Attendance confirmed! Redirecting to dashboard...';
        
        setTimeout(() => {
          router.push('/student/dashboard');
        }, 1500);
      }
    } catch (err) {
      console.error('Registration error:', err);
      error.value = err.response?.data?.message || 'Failed to register. Please try again.';
    } finally {
      loading.value = false;
    }
  };

  const cancelEdit = () => {
    editing.value = false;
    loadRegistration();
  };

  const confirmCancel = async () => {
    const confirmed = await confirm({
      title: 'Cancel Registration?',
      message: 'Are you sure you want to cancel your registration? This action cannot be undone.',
      confirmLabel: 'Yes, Cancel',
      variant: 'danger'
    });
    if (confirmed) {
      cancelRegistration();
    }
  };

  const cancelRegistration = async () => {
    loading.value = true;
    try {
      await api.delete(`/registrations/${registration.value.id}`);
      registration.value = null;
      successMessage.value = 'Registration cancelled successfully';
      form.value = {
        specialNeeds: '',
        parentName: '',
        parentRelation: 'parent',
        parentName2: '',
        parentRelation2: 'parent',
        confirmed: true
      };
    } catch (err) {
      error.value = 'Failed to cancel registration';
    } finally {
      loading.value = false;
    }
  };

  const handleOnline = () => { isOnline.value = true; loadSettings(); loadRegistration(); };
  const handleOffline = () => { isOnline.value = false; };

  const initListeners = () => {
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    loadSettings();
    loadRegistration();

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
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
    registration,
    settings,
    editing,
    loading,
    error,
    successMessage,
    isOnline,
    form,
    hasRegistration,
    ceremonyYear,
    submitRegistration,
    cancelEdit,
    confirmCancel,
    initListeners,
    navigation,
    bottomNavigation
  };
}
