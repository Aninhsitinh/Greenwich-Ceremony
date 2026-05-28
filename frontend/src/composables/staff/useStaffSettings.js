import { ref, computed } from 'vue';
import { useI18n } from 'vue-i18n';
import { useAuthStore } from '@/stores/auth';
import { useToast } from 'vue-toastification';
import api from '@/services/api';
import { authService } from '@/services/authService';

export function useStaffSettings() {
  const authStore = useAuthStore();
  const { t } = useI18n();
  const toast = useToast();

  const navigation = computed(() => [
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
  ]);

  const bottomNavigation = computed(() => [
    { path: '/staff', icon: 'home', label: t('staff.nav_home') },
    { path: '/staff/qr-scanner', icon: 'qr_code_scanner', label: t('staff.nav_scan') },
    { path: '/staff/gown-collection', icon: 'checkroom', label: t('staff.nav_gown') },
    { path: '/staff/logistics', icon: 'inventory_2', label: t('staff.nav_logistics', 'Logistics') },
    { path: '/staff/finance', icon: 'payments', label: t('staff.nav_refunds', 'Refunds') },
    { path: '/staff/student-list', icon: 'group', label: t('staff.nav_students') }
  ]);

  // State
  const loading = ref(true);
  const saving = ref(false);
  const isEditing = ref(false);
  const profile = ref(null);
  const showSuccessMessage = ref(false);
  const successMessageText = ref('Your changes have been saved successfully');

  // Password Change State
  const showPasswordModal = ref(false);
  const passwordStep = ref(1);
  const passwordOtp = ref('');
  const resetToken = ref('');
  const passwordForm = ref({
    newPassword: '',
    confirmPassword: ''
  });
  const changingPassword = ref(false);
  const passwordError = ref('');
  const passwordSuccess = ref('');

  // Photo Upload State
  const fileInput = ref(null);
  const uploadingPhoto = ref(false);

  const editForm = ref({
    fullName: '',
    email: '',
    phone: '',
    jobTitle: ''
  });

  const avatarStyle = computed(() => {
    if (profile.value?.profilePhoto) {
      return `background-image: url('${profile.value.profilePhoto}')`;
    }
    return `background-image: url('https://ui-avatars.com/api/?name=${profile.value?.fullName || 'Staff'}&background=111827&color=fff&size=200')`;
  });

  // Load profile
  const loadProfile = async () => {
    loading.value = true;
    try {
      const response = await api.get('/staff/profile');
      if (response.data.success) {
        profile.value = response.data.data.user;
      }
    } catch (error) {
      console.error('Error loading profile:', error);
    } finally {
      loading.value = false;
    }
  };

  // Start editing
  const startEdit = () => {
    editForm.value = {
      fullName: profile.value?.fullName || '',
      email: profile.value?.email || '',
      phone: profile.value?.phone || '',
      jobTitle: profile.value?.jobTitle || 'Mentor'
    };
    isEditing.value = true;
  };

  // Cancel editing
  const cancelEdit = () => {
    isEditing.value = false;
    editForm.value = { fullName: '', email: '', phone: '', jobTitle: '' };
  };

  // Save profile
  const saveProfile = async () => {
    saving.value = true;
    try {
      const response = await api.patch('/staff/profile', editForm.value);
      if (response.data.success) {
        profile.value = response.data.data.user;
        authStore.user = response.data.data.user;
        isEditing.value = false;
        showSuccess(t('staff.profile_updated', 'Profile Updated!'), t('staff.changes_saved', 'Your changes have been saved successfully'));
      }
    } catch (error) {
      console.error('Error updating profile:', error);
      toast.error(t('staff.failed_update_profile', 'Failed to update profile. Please try again.'));
    } finally {
      saving.value = false;
    }
  };

  // Handle Photo Upload
  const handlePhotoUpload = async (event) => {
    const file = event.target.files[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      toast.warning(t('staff.select_image_file', 'Please select an image file'));
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      toast.warning(t('staff.image_size_limit', 'Image size must be less than 5MB'));
      return;
    }

    uploadingPhoto.value = true;

    try {
      const reader = new FileReader();
      reader.onload = async (e) => {
        const base64Image = e.target.result;
        
        try {
          const response = await api.patch('/staff/profile', {
            profilePhoto: base64Image
          });

          if (response.data.success) {
            profile.value = response.data.data.user;
            authStore.user = response.data.data.user;
            showSuccess(t('staff.photo_updated', 'Photo Updated!'), t('staff.photo_updated_desc', 'Your profile photo has been updated'));
          }
        } catch (error) {
          console.error('Error uploading photo:', error);
          toast.error(t('staff.failed_upload_photo', 'Failed to upload photo'));
        } finally {
          uploadingPhoto.value = false;
        }
      };
      reader.readAsDataURL(file);
    } catch (error) {
      console.error('Error reading file:', error);
      uploadingPhoto.value = false;
    }
  };

  // Password Change Logic
  const openPasswordModal = () => {
    passwordForm.value = { newPassword: '', confirmPassword: '' };
    passwordOtp.value = '';
    resetToken.value = '';
    passwordStep.value = 1;
    passwordError.value = '';
    passwordSuccess.value = '';
    showPasswordModal.value = true;
  };

  const closePasswordModal = () => {
    showPasswordModal.value = false;
  };

  // Step 1: Request OTP
  const handleRequestOTP = async () => {
      changingPassword.value = true;
      passwordError.value = '';
      passwordSuccess.value = '';

      try {
          await authService.forgotPassword(profile.value.email);
          passwordSuccess.value = t('staff.otp_sent', 'OTP sent!');
          setTimeout(() => {
              passwordStep.value = 2;
              passwordSuccess.value = '';
          }, 1000);
      } catch (error) {
          passwordError.value = error.response?.data?.message || t('staff.failed_send_otp', 'Failed to send OTP.');
      } finally {
          changingPassword.value = false;
      }
  };

  // Step 2: Verify OTP
  const handleVerifyOTP = async () => {
      changingPassword.value = true;
      passwordError.value = '';

      try {
          const response = await authService.verifyOTP(profile.value.email, passwordOtp.value);
          if (response.data && response.data.resetToken) {
              resetToken.value = response.data.resetToken;
              passwordStep.value = 3;
              passwordSuccess.value = '';
          } else {
              throw new Error('Invalid response');
          }
      } catch (error) {
          passwordError.value = error.response?.data?.message || t('staff.invalid_otp', 'Invalid OTP code.');
      } finally {
          changingPassword.value = false;
      }
  };

  // Step 3: Reset Password
  const handleResetPassword = async () => {
      passwordError.value = '';
      
      if (passwordForm.value.newPassword !== passwordForm.value.confirmPassword) {
          passwordError.value = t('staff.passwords_not_match', 'Passwords do not match');
          return;
      }

      if (passwordForm.value.newPassword.length < 6) {
          passwordError.value = t('staff.password_min_length', 'Password must be at least 6 characters');
          return;
      }

      changingPassword.value = true;

      try {
          await authService.resetPassword(profile.value.email, resetToken.value, passwordForm.value.newPassword);
          showSuccess(t('staff.password_changed', 'Password Changed!'), t('staff.password_changed_desc', 'Your password has been updated successfully'));
          closePasswordModal();
      } catch (error) {
          passwordError.value = error.response?.data?.message || t('staff.failed_change_password', 'Failed to change password');
      } finally {
          changingPassword.value = false;
      }
  };

  const showSuccess = (title, message) => {
    successMessageText.value = message;
    showSuccessMessage.value = true;
    setTimeout(() => {
      showSuccessMessage.value = false;
    }, 3000);
  };

  return {
    navigation,
    bottomNavigation,
    loading,
    saving,
    isEditing,
    profile,
    showSuccessMessage,
    successMessageText,
    showPasswordModal,
    passwordStep,
    passwordOtp,
    resetToken,
    passwordForm,
    changingPassword,
    passwordError,
    passwordSuccess,
    fileInput,
    uploadingPhoto,
    editForm,
    avatarStyle,
    loadProfile,
    startEdit,
    cancelEdit,
    saveProfile,
    handlePhotoUpload,
    openPasswordModal,
    closePasswordModal,
    handleRequestOTP,
    handleVerifyOTP,
    handleResetPassword,
    showSuccess
  };
}
