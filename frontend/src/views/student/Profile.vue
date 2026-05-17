<template>
  <ResponsiveLayout
    :navigation="navigation"
    :bottom-navigation="bottomNavigation"
    :page-title="$t('student.profile_title')"
  >
    <div class="w-full max-w-3xl mx-auto px-4 py-6 space-y-6">
      
      <!-- Success/Error Messages -->
      <ProfileAlerts
        :successMessage="successMessage"
        :errorMessage="errorMessage"
      />

      <!-- Profile Hero Card -->
      <ProfileHero
        :user="user"
        :avatarStyle="avatarStyle"
        :editing="editing"
        @photo-upload="handlePhotoUpload"
        @edit-click="editing = true"
      />

      <!-- Profile Information Form -->
      <ProfileEditForm
        v-if="editing"
        v-model:fullName="formData.fullName"
        v-model:phoneNumber="formData.phoneNumber"
        v-model:classOf="formData.classOf"
        v-model:jobPosition="formData.jobPosition"
        v-model:jobCompany="formData.jobCompany"
        :user="user"
        :formData="formData"
        :loading="loading"
        @submit="handleUpdate"
        @cancel="cancelEdit"
      />

      <!-- Account Settings -->
      <ProfileAccountSettings />

    </div>
  </ResponsiveLayout>
</template>

<script setup>
import { onMounted } from 'vue';
import { useStudentProfile } from '@/composables/student/useStudentProfile';
import ResponsiveLayout from '@/components/common/ResponsiveLayout.vue';
import ProfileAlerts from '@/components/profile/ProfileAlerts.vue';
import ProfileHero from '@/components/profile/ProfileHero.vue';
import ProfileEditForm from '@/components/profile/ProfileEditForm.vue';
import ProfileAccountSettings from '@/components/profile/ProfileAccountSettings.vue';

const {
  editing,
  loading,
  successMessage,
  errorMessage,
  formData,
  user,
  avatarStyle,
  initializeFormData,
  navigation,
  bottomNavigation,
  handlePhotoUpload,
  handleUpdate,
  cancelEdit
} = useStudentProfile();

onMounted(initializeFormData);
</script>
