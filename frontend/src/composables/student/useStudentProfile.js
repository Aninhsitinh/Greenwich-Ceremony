import { ref, computed } from 'vue';
import { useI18n } from 'vue-i18n';
import { useRouter } from 'vue-router';
import { useAuthStore } from '@/stores/auth';
import api from '@/services/api';

export function useStudentProfile() {
  const router = useRouter();
  const authStore = useAuthStore();
  const { t } = useI18n();

  const editing = ref(false);
  const loading = ref(false);
  const successMessage = ref('');
  const errorMessage = ref('');

  const formData = ref({
    fullName: '',
    phoneNumber: '',
    classOf: '',
    jobPosition: '',
    jobCompany: ''
  });

  const profilePhoto = ref(null);
  const uploadingPhoto = ref(false);

  const user = computed(() => authStore.user);

  const avatarStyle = computed(() => {
    if (profilePhoto.value) {
      return `background-image: url('${profilePhoto.value}')`;
    }
    if (user.value?.profilePhoto) {
      return `background-image: url('${user.value.profilePhoto}')`;
    }
    return `background-image: url('https://ui-avatars.com/api/?name=${user.value?.fullName}&background=111827&color=fff&size=200')`;
  });

  const initializeFormData = () => {
    formData.value = {
      fullName: user.value?.fullName || '',
      phoneNumber: user.value?.phone || '',
      classOf: user.value?.classOf || new Date().getFullYear(),
      jobPosition: user.value?.jobPosition || '',
      jobCompany: user.value?.jobCompany || ''
    };
    profilePhoto.value = user.value?.profilePhoto || null;
  };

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

  const showSuccess = (message) => {
    successMessage.value = message;
    setTimeout(() => { successMessage.value = ''; }, 5000);
  };

  const showError = (message) => {
    errorMessage.value = message;
    setTimeout(() => { errorMessage.value = ''; }, 5000);
  };

  const clearMessages = () => {
    successMessage.value = '';
    errorMessage.value = '';
  };

  const handlePhotoUpload = async (event) => {
    const file = event.target.files[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      showError('Please select an image file');
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      showError('Image size must be less than 5MB');
      return;
    }

    uploadingPhoto.value = true;
    clearMessages();

    try {
      const reader = new FileReader();
      reader.onload = async (e) => {
        const base64Image = e.target.result;
        profilePhoto.value = base64Image;

        try {
          const response = await api.put('/auth/profile', {
            profilePhoto: base64Image
          });

          if (response.data.success) {
            await authStore.refreshUser();
            showSuccess('Profile photo updated successfully!');
          }
        } catch (error) {
          console.error('Error uploading photo:', error);
          showError(error.response?.data?.message || 'Failed to upload photo');
          profilePhoto.value = user.value?.profilePhoto || null;
        } finally {
          uploadingPhoto.value = false;
        }
      };
      reader.readAsDataURL(file);
    } catch (error) {
      console.error('Error reading file:', error);
      showError('Failed to read image file');
      uploadingPhoto.value = false;
    }
  };

  const handleUpdate = async () => {
    loading.value = true;
    clearMessages();

    try {
      const response = await api.put('/auth/profile', {
        fullName: formData.value.fullName,
        phone: formData.value.phoneNumber,
        classOf: formData.value.classOf,
        jobPosition: formData.value.jobPosition || null,
        jobCompany: formData.value.jobCompany || null,
      });
      
      if (response.data.success) {
        await authStore.refreshUser();
        showSuccess('Profile updated successfully!');
        editing.value = false;
      }
    } catch (error) {
      console.error('Error updating profile:', error);
      showError(error.response?.data?.message || 'Failed to update profile');
    } finally {
      loading.value = false;
    }
  };

  const cancelEdit = () => {
    editing.value = false;
    initializeFormData();
    clearMessages();
  };

  return {
    editing,
    loading,
    successMessage,
    errorMessage,
    formData,
    profilePhoto,
    uploadingPhoto,
    user,
    avatarStyle,
    initializeFormData,
    navigation,
    bottomNavigation,
    handlePhotoUpload,
    handleUpdate,
    cancelEdit,
    showSuccess,
    showError,
    clearMessages
  };
}
