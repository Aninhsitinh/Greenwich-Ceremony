import { ref, computed, onMounted } from 'vue';
import { useAuthStore } from '@/stores/auth';
import api from '@/services/api';
import { authService } from '@/services/authService';
import { useToast } from 'vue-toastification';

export function useAdminSettings() {
  const authStore = useAuthStore();
  const toast = useToast();

  const loading = ref(true);
  const saving = ref(false);
  const isEditing = ref(false);
  const profile = ref(null);
  const showSuccessMessage = ref(false);
  const successMessageText = ref('');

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
  const uploadingPhoto = ref(false);

  const editForm = ref({
    fullName: '',
    email: '',
    phone: ''
  });

  const avatarStyle = computed(() => {
    if (profile.value?.profilePhoto) {
      return `background-image: url('${profile.value.profilePhoto}')`;
    }
    return `background-image: url('https://ui-avatars.com/api/?name=${profile.value?.fullName || 'Admin'}&background=3b82f6&color=fff&size=200')`;
  });

  const loadProfile = async () => {
    loading.value = true;
    try {
      const response = await api.get('/auth/me');
      if (response.data.success) {
        profile.value = response.data.data.user;
      }
    } catch (error) {
      console.error('Error loading profile:', error);
      toast.error('Failed to load admin profile');
    } finally {
      loading.value = false;
    }
  };

  const startEdit = () => {
    editForm.value = {
      fullName: profile.value?.fullName || '',
      email: profile.value?.email || '',
      phone: profile.value?.phone || ''
    };
    isEditing.value = true;
  };

  const cancelEdit = () => {
    isEditing.value = false;
    editForm.value = { fullName: '', email: '', phone: '' };
  };

  const saveProfile = async () => {
    saving.value = true;
    try {
      const response = await api.put('/auth/profile', {
        fullName: editForm.value.fullName,
        phone: editForm.value.phone
      });
      if (response.data.success) {
        profile.value = response.data.data.user;
        authStore.user = response.data.data.user; // Update store
        isEditing.value = false;
        showSuccess('Profile Updated!', 'Your changes have been saved successfully');
      }
    } catch (error) {
      console.error('Error updating profile:', error);
      toast.error('Failed to update profile');
    } finally {
      saving.value = false;
    }
  };

  const handlePhotoUpload = async (event) => {
    const file = event.target.files[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      toast.error('Please select an image file');
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      toast.error('Image size must be less than 5MB');
      return;
    }

    uploadingPhoto.value = true;

    try {
      const reader = new FileReader();
      reader.onload = async (e) => {
        const base64Image = e.target.result;
        try {
          const response = await api.put('/auth/profile', {
            profilePhoto: base64Image
          });
          if (response.data.success) {
            profile.value = response.data.data.user;
            authStore.user = response.data.data.user;
            showSuccess('Photo Updated!', 'Your profile photo has been updated');
          }
        } catch (error) {
          console.error('Error uploading photo:', error);
          toast.error('Failed to upload photo');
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

  const handleRequestOTP = async () => {
    changingPassword.value = true;
    passwordError.value = '';
    passwordSuccess.value = '';

    try {
      await authService.forgotPassword(profile.value.email);
      passwordSuccess.value = 'OTP sent!';
      setTimeout(() => {
        passwordStep.value = 2;
        passwordSuccess.value = '';
      }, 1000);
    } catch (error) {
      passwordError.value = error.response?.data?.message || 'Failed to send OTP.';
    } finally {
      changingPassword.value = false;
    }
  };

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
      passwordError.value = error.response?.data?.message || 'Invalid OTP code.';
    } finally {
      changingPassword.value = false;
    }
  };

  const handleResetPassword = async () => {
    passwordError.value = '';
    
    if (passwordForm.value.newPassword !== passwordForm.value.confirmPassword) {
      passwordError.value = 'Passwords do not match';
      return;
    }

    if (passwordForm.value.newPassword.length < 6) {
      passwordError.value = 'Password must be at least 6 characters';
      return;
    }

    changingPassword.value = true;

    try {
      await authService.resetPassword(profile.value.email, resetToken.value, passwordForm.value.newPassword);
      showSuccess('Password Changed!', 'Your password has been updated successfully');
      closePasswordModal();
    } catch (error) {
      passwordError.value = error.response?.data?.message || 'Failed to change password';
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

  onMounted(() => {
    loadProfile();
  });

  return {
    loading,
    saving,
    isEditing,
    profile,
    showSuccessMessage,
    successMessageText,
    showPasswordModal,
    passwordStep,
    passwordOtp,
    passwordForm,
    changingPassword,
    passwordError,
    passwordSuccess,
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
    handleResetPassword
  };
}
