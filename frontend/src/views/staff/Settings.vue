<template>
  <ResponsiveLayout
    :navigation="navigation"
    :bottom-navigation="bottomNavigation"
    :page-title="$t('nav.settings')"
  >
    <div class="w-full max-w-4xl mx-auto px-4 py-6 space-y-6">
      
      <!-- Profile Header / Hero -->
      <SettingsHero
        :profile="profile"
        :avatarStyle="avatarStyle"
        :uploadingPhoto="uploadingPhoto"
        :isEditing="isEditing"
        @upload="handlePhotoUpload"
        @edit="startEdit"
        @change-password="openPasswordModal"
      />

      <!-- Edit Mode - Form -->
      <SettingsEditForm
        v-if="isEditing"
        v-model:fullName="editForm.fullName"
        v-model:jobTitle="editForm.jobTitle"
        v-model:phone="editForm.phone"
        v-model:email="editForm.email"
        :editForm="editForm"
        :saving="saving"
        @save="saveProfile"
        @cancel="cancelEdit"
      />

      <!-- Success Message Banner -->
      <SettingsBanner
        :showSuccessMessage="showSuccessMessage"
        :successMessageText="successMessageText"
      />

      <!-- Password Change Modal -->
      <SettingsPasswordModal
        :showPasswordModal="showPasswordModal"
        :passwordStep="passwordStep"
        v-model:passwordOtp="passwordOtp"
        :passwordForm="passwordForm"
        :changingPassword="changingPassword"
        :passwordError="passwordError"
        :passwordSuccess="passwordSuccess"
        :profile="profile"
        @close="closePasswordModal"
        @request-otp="handleRequestOTP"
        @verify-otp="handleVerifyOTP"
        @reset-password="handleResetPassword"
        @back-step="passwordStep = 1"
      />

    </div>
  </ResponsiveLayout>
</template>

<script setup>
import { onMounted, onActivated } from 'vue';
import { useStaffSettings } from '@/composables/staff/useStaffSettings';
import ResponsiveLayout from '@/components/common/ResponsiveLayout.vue';
import SettingsHero from '@/components/settings/SettingsHero.vue';
import SettingsEditForm from '@/components/settings/SettingsEditForm.vue';
import SettingsBanner from '@/components/settings/SettingsBanner.vue';
import SettingsPasswordModal from '@/components/settings/SettingsPasswordModal.vue';

const {
  navigation,
  bottomNavigation,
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
  isEditing,
  saving,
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
} = useStaffSettings();

onMounted(() => {
  loadProfile();
});

onActivated(() => {
  loadProfile();
});
</script>
