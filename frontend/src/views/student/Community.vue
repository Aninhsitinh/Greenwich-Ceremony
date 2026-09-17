<template>
  <ResponsiveLayout
    :navigation="navigation"
    :bottom-navigation="bottomNavigation"
    :page-title="$t('student.nav_community', 'Community')"
  >
    <div class="max-w-4xl mx-auto px-4 py-6 space-y-6 pb-24 lg:pb-12">
      <!-- Create Post Card -->
      <div class="bg-white dark:bg-gray-800 rounded-2xl p-4 shadow-sm border border-gray-100 dark:border-gray-700/50 space-y-4">
        <div class="flex items-center gap-3">
          <div class="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center text-primary font-bold overflow-hidden flex-shrink-0">
            <img v-if="user?.profilePhoto" :src="getFileUrl(user.profilePhoto)" alt="Avatar" class="w-full h-full object-cover" />
            <span v-else>{{ user?.fullName?.charAt(0).toUpperCase() }}</span>
          </div>
          <button 
            @click="openCreateModal"
            class="flex-1 text-left px-4 py-2.5 bg-gray-50 dark:bg-gray-700/50 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-xl text-gray-500 text-sm transition-colors cursor-pointer border-none outline-none"
          >
            {{ $t('community.whats_on_your_mind', "What's on your mind?") }}
          </button>
        </div>
      </div>

      <PostFeedList :refreshTrigger="refreshTrigger" />
    </div>

    <!-- Create Post Dialog Modal -->
    <div 
      v-if="showCreateModal" 
      class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm transition-all duration-300"
    >
      <div class="bg-white dark:bg-gray-800 rounded-3xl w-full max-w-lg max-h-[90vh] flex flex-col shadow-2xl border border-gray-100 dark:border-gray-700/50 animate-scaleUp">
        <!-- Modal Header -->
        <div class="px-6 py-4 border-b border-gray-100 dark:border-gray-700/50 flex items-center justify-between shrink-0">
          <h3 class="text-base font-extrabold text-gray-900 dark:text-white">
            {{ $t('community.create_post', 'Create Post') }}
          </h3>
          <button 
            @click="closeCreateModal"
            class="w-8 h-8 rounded-full bg-gray-50 dark:bg-gray-700 hover:bg-gray-100 dark:hover:bg-gray-600 flex items-center justify-center text-gray-400 hover:text-gray-700 transition-colors cursor-pointer border-none"
          >
            <span class="material-symbols-outlined text-[18px]">close</span>
          </button>
        </div>

        <!-- Modal Form -->
        <form @submit.prevent="submitPost" class="p-6 space-y-4 overflow-y-auto no-scrollbar">
          <!-- Category selection -->
          <div class="space-y-1">
            <label class="text-xs font-bold text-gray-400 uppercase">{{ $t('community.category', 'Category') }}</label>
            <select
              v-model="newPost.category"
              class="w-full px-4 py-2.5 bg-gray-50 dark:bg-gray-700 border border-transparent rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary text-gray-900 dark:text-white"
            >
              <option value="general">{{ $t('community.cat_general', 'General') }}</option>
              <option value="questions">{{ $t('community.cat_questions', 'Q&A') }}</option>
              <option value="tips">{{ $t('community.cat_tips', 'Tips & Tricks') }}</option>
            </select>
          </div>

          <!-- Title -->
          <div class="space-y-1">
            <label class="text-xs font-bold text-gray-400 uppercase">{{ $t('community.title', 'Title') }}</label>
            <input
              v-model="newPost.title"
              type="text"
              required
              :placeholder="$t('community.title_placeholder', 'Enter a catchy title...')"
              class="w-full px-4 py-2.5 bg-gray-50 dark:bg-gray-700 border border-transparent rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary text-gray-900 dark:text-white"
            />
          </div>

          <!-- Content -->
          <div class="space-y-1">
            <label class="text-xs font-bold text-gray-400 uppercase">{{ $t('community.content', 'Content') }}</label>
            <textarea
              v-model="newPost.content"
              required
              rows="4"
              :placeholder="$t('community.content_placeholder', 'Share your thoughts, tips, or graduation excitement...')"
              class="w-full px-4 py-2.5 bg-gray-50 dark:bg-gray-700 border border-transparent rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary text-gray-900 dark:text-white resize-none"
            ></textarea>
          </div>

          <!-- Image Upload / Preview -->
          <div class="space-y-2">
            <label class="text-xs font-bold text-gray-400 uppercase">{{ $t('community.images', 'Images') }}</label>
            
            <!-- Image Previews -->
            <div v-if="newPost.images.length > 0" class="grid grid-cols-2 gap-2 mb-2">
              <div v-for="(img, index) in newPost.images" :key="index" class="relative rounded-xl overflow-hidden border border-gray-200 dark:border-gray-700 h-32 flex justify-center bg-gray-100 dark:bg-gray-900 group">
                <img :src="getFileUrl(img)" class="w-full h-full object-cover" />
                <button 
                  type="button"
                  @click="removeImage(index)"
                  class="absolute top-1 right-1 w-6 h-6 bg-black/50 hover:bg-black/70 text-white rounded-full flex items-center justify-center transition-colors border-none cursor-pointer opacity-0 group-hover:opacity-100"
                >
                  <span class="material-symbols-outlined text-[14px]">close</span>
                </button>
              </div>
            </div>
            
            <div class="relative">
              <input
                type="file"
                multiple
                accept="image/*"
                @change="handleImageSelect"
                class="hidden"
                id="post-image-upload"
              />
              <label 
                for="post-image-upload"
                class="flex flex-col items-center justify-center w-full h-24 px-4 border-2 border-dashed border-gray-300 dark:border-gray-600 rounded-xl bg-gray-50 dark:bg-gray-700/50 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors cursor-pointer"
              >
                <div v-if="uploadingImage" class="flex flex-col items-center justify-center gap-1">
                  <div class="w-5 h-5 rounded-full border-2 border-primary border-t-transparent animate-spin"></div>
                  <span class="text-[10px] text-gray-500">{{ $t('community.uploading', 'Uploading...') }}</span>
                </div>
                <div v-else class="flex flex-col items-center justify-center gap-1 text-gray-500 dark:text-gray-400">
                  <span class="material-symbols-outlined text-[24px]">add_photo_alternate</span>
                  <span class="text-xs font-medium">{{ $t('community.upload_image', 'Click to upload images') }}</span>
                </div>
              </label>
            </div>
          </div>

          <!-- Moderation warning messages -->
          <div v-if="moderationError" class="p-3.5 bg-red-50 dark:bg-red-950/20 border border-red-200 dark:border-red-900/50 rounded-xl flex items-start gap-2.5 text-red-700 dark:text-red-400 text-xs">
            <span class="material-symbols-outlined text-[18px]">warning</span>
            <div>
              <p class="font-bold mb-0.5">{{ $t('community.moderation_failed', 'Content Warning') }}</p>
              <p>{{ moderationError }}</p>
            </div>
          </div>

          <!-- Modal Action Buttons -->
          <div class="flex gap-3 justify-end pt-2 shrink-0">
            <button
              type="button"
              @click="closeCreateModal"
              class="px-5 py-2.5 bg-gray-100 hover:bg-gray-200 dark:bg-gray-700 dark:hover:bg-gray-600 rounded-xl text-xs font-bold text-gray-700 dark:text-gray-300 transition-all border-none cursor-pointer"
            >
              {{ $t('common.cancel', 'Cancel') }}
            </button>
            <button
              type="submit"
              :disabled="submittingPost"
              class="px-5 py-2.5 bg-primary hover:bg-primary-dark disabled:bg-gray-300 text-white rounded-xl text-xs font-bold transition-all border-none cursor-pointer flex items-center justify-center gap-1.5 shadow-sm shadow-primary/20"
            >
              <div v-if="submittingPost" class="w-3.5 h-3.5 rounded-full border-2 border-white border-t-transparent animate-spin"></div>
              <span>{{ submittingPost ? $t('community.analyzing', 'Analyzing...') : $t('community.publish', 'Publish') }}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  </ResponsiveLayout>
</template>

<script setup>
import { ref, reactive, computed } from 'vue';
import { useI18n } from 'vue-i18n';
import Swal from 'sweetalert2';
import { useAuthStore } from '@/stores/auth';
import api, { getFileUrl } from '@/services/api';
import ResponsiveLayout from '@/components/common/ResponsiveLayout.vue';
import PostFeedList from '@/components/community/PostFeedList.vue';

const { t } = useI18n();
const authStore = useAuthStore();
const user = computed(() => authStore.user);

// Navigation duplication for ResponsiveLayout mapping
const navigation = computed(() => [
  { path: '/student/dashboard', icon: 'dashboard', label: t('student.nav_dashboard') },
  { path: '/student/profile', icon: 'person', label: t('student.nav_profile') },
  { path: '/student/ticket', icon: 'qr_code_2', label: t('student.nav_ticket') },
  { path: '/student/invitations', icon: 'mail', label: t('student.nav_invitations', 'Invitations') },
  { path: '/student/seat-booking', icon: 'event_seat', label: t('student.nav_seats') },
  { path: '/student/gown-collection', icon: 'checkroom', label: t('student.nav_gown') },
  { path: '/student/booking-confirmation', icon: 'payments', label: t('student.nav_payments') },
  { path: '/student/community', icon: 'forum', label: t('student.nav_community', 'Community') },
  { path: '/student/chat', icon: 'support_agent', label: t('student.nav_chat') }
]);

const bottomNavigation = computed(() => [
  { path: '/student/dashboard', icon: 'dashboard', label: t('student.nav_home') },
  { path: '/student/ticket', icon: 'qr_code_2', label: t('student.nav_ticket_short') },
  { path: '/student/community', icon: 'forum', label: t('student.nav_community', 'Community') },
  { path: '/student/seat-booking', icon: 'event_seat', label: t('student.nav_seats_short', 'Seats') },
  { path: '/student/profile', icon: 'person', label: t('student.nav_profile') }
]);

const refreshTrigger = ref(0);

// Create Post Modal State
const showCreateModal = ref(false);
const submittingPost = ref(false);
const uploadingImage = ref(false);
const moderationError = ref('');
const newPost = reactive({
  title: '',
  summary: '',
  content: '',
  category: 'general',
  images: []
});

// Functions

const openCreateModal = () => {
  newPost.title = '';
  newPost.summary = '';
  newPost.content = '';
  newPost.category = 'general';
  newPost.images = [];
  moderationError.value = '';
  uploadingImage.value = false;
  showCreateModal.value = true;
};

const closeCreateModal = () => {
  showCreateModal.value = false;
};

const handleImageSelect = async (event) => {
  const files = Array.from(event.target.files);
  if (!files.length) return;

  const validFiles = files.filter(file => {
    if (file.size > 10 * 1024 * 1024) {
      Swal.fire({ icon: 'warning', title: t('common.error'), text: t('community.some_files_too_large', 'A file is too large (max 10MB) and was skipped.') });
      return false;
    }
    return true;
  });

  if (!validFiles.length) return;

  uploadingImage.value = true;
  try {
    const uploadPromises = validFiles.map(async (file) => {
      const formData = new FormData();
      formData.append('image', file);
      const res = await api.post('/upload/community', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      return res.data;
    });

    const results = await Promise.all(uploadPromises);
    results.forEach(res => {
      if (res.success) {
        newPost.images.push(res.url);
      }
    });
  } catch (error) {
    console.error('Image upload error:', error);
    Swal.fire({ icon: 'error', title: t('common.error'), text: t('community.upload_failed', 'Failed to upload images. Please try again.') });
  } finally {
    uploadingImage.value = false;
    event.target.value = ''; // Reset input
  }
};

const removeImage = (index) => {
  newPost.images.splice(index, 1);
};

const submitPost = async () => {
  submittingPost.value = true;
  moderationError.value = '';
  try {
    newPost.summary = newPost.content.substring(0, 100);
    // Backward compatibility: set coverImage as first image if exists
    if (newPost.images.length > 0) {
      newPost.coverImage = newPost.images[0];
    } else {
      newPost.coverImage = '';
    }
    const campus = authStore.user?.campus || 'HCM';
    const res = await api.post(`/posts/${campus}`, { ...newPost, campus });
    if (res.data.success) {
      closeCreateModal();
      refreshTrigger.value++;
    }
  } catch (error) {
    console.error('Create post error:', error);
    if (error.response?.data?.message) {
      let msg = error.response.data.message;
      if (msg === 'MODERATION_REJECTED') {
        const label = error.response.data.data?.label || 'default';
        msg = t(`community.moderation_error_${label}`, t('community.moderation_error_default'));
      }
      moderationError.value = msg;
    } else {
      moderationError.value = t('community.moderation_error_default', 'Failed to submit post. Please try again.');
    }
  } finally {
    submittingPost.value = false;
  }
};

</script>

<style scoped>
.no-scrollbar::-webkit-scrollbar {
  display: none;
}
.no-scrollbar {
  -ms-overflow-style: none;
  scrollbar-width: none;
}
@keyframes scaleUp {
  from { transform: scale(0.95); opacity: 0; }
  to { transform: scale(1); opacity: 1; }
}
.animate-scaleUp {
  animation: scaleUp 0.2s cubic-bezier(0.16, 1, 0.3, 1) forwards;
}
</style>
