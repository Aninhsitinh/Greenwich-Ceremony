<template>
  <ResponsiveLayout
    :navigation="navigation"
    :bottom-navigation="bottomNavigation"
    :page-title="$t('staff.community_moderation', 'Community Moderation')"
  >
    <div class="max-w-5xl mx-auto px-4 py-6 space-y-6 pb-24 lg:pb-12">
      <!-- Tabs -->
      <div class="flex border-b border-gray-200 dark:border-gray-700">
        <button 
          @click="activeTab = 'feed'"
          :class="[
            'px-6 py-3 text-sm font-bold border-b-2 transition-all cursor-pointer bg-transparent outline-none',
            activeTab === 'feed'
              ? 'border-primary text-primary'
              : 'border-transparent text-gray-500 hover:text-gray-700 dark:text-gray-400'
          ]"
        >
          {{ $t('community.feed', 'Community Feed') }}
        </button>
        <button 
          @click="activeTab = 'moderation'"
          :class="[
            'px-6 py-3 text-sm font-bold border-b-2 transition-all cursor-pointer bg-transparent outline-none',
            activeTab === 'moderation'
              ? 'border-primary text-primary'
              : 'border-transparent text-gray-500 hover:text-gray-700 dark:text-gray-400'
          ]"
        >
          {{ $t('moderation.queue', 'Moderation Queue') }}
        </button>
        <button 
          @click="activeTab = 'announcement'"
          :class="[
            'px-6 py-3 text-sm font-bold border-b-2 transition-all cursor-pointer bg-transparent outline-none',
            activeTab === 'announcement'
              ? 'border-primary text-primary'
              : 'border-transparent text-gray-500 hover:text-gray-700 dark:text-gray-400'
          ]"
        >
          {{ $t('moderation.post_announcement', 'Post Announcement') }}
        </button>
      </div>

      <!-- Tab: Community Feed -->
      <div v-if="activeTab === 'feed'" class="space-y-6">
        <PostFeedList :refreshTrigger="refreshTrigger" />
      </div>

      <!-- Tab: Moderation Queue -->
      <div v-if="activeTab === 'moderation'" class="space-y-6">
        <div v-if="loading" class="flex flex-col items-center justify-center p-12 space-y-3">
          <div class="w-8 h-8 rounded-full border-4 border-primary border-t-transparent animate-spin"></div>
          <p class="text-sm text-gray-400">{{ $t('common.loading', 'Loading Queue...') }}</p>
        </div>

        <div v-else-if="flaggedPosts.length === 0" class="bg-white dark:bg-gray-800 rounded-2xl p-8 text-center border border-gray-100 dark:border-gray-700/50 shadow-sm">
          <span class="material-symbols-outlined text-5xl text-green-500 mb-3">check_circle</span>
          <h4 class="text-base font-bold text-gray-900 dark:text-white mb-1">{{ $t('moderation.all_clear', 'All Clear!') }}</h4>
          <p class="text-gray-500 dark:text-gray-400 text-xs">{{ $t('moderation.no_flagged_posts', 'There are no posts currently waiting in the moderation queue.') }}</p>
        </div>

        <div v-else class="space-y-6">
          <div 
            v-for="post in flaggedPosts" 
            :key="post.id" 
            class="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700/50 overflow-hidden"
          >
            <!-- Header -->
            <div class="p-4 bg-gray-50/50 dark:bg-gray-800/40 border-b border-gray-100 dark:border-gray-700/50 flex items-center justify-between">
              <div class="flex items-center gap-3">
                <div class="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center text-primary font-bold overflow-hidden">
                  <img loading="lazy" v-if="post.author?.profilePhoto" :src="getFileUrl(post.author.profilePhoto)" alt="Avatar" class="w-full h-full object-cover" />
                  <span v-else>{{ post.author?.fullName?.charAt(0).toUpperCase() }}</span>
                </div>
                <div>
                  <h4 class="font-bold text-gray-900 dark:text-white text-sm">{{ post.author?.fullName }}</h4>
                  <p class="text-[11px] text-gray-400">{{ formatDate(post.createdAt) }} • {{ post.author?.studentId || 'Staff' }}</p>
                </div>
              </div>
              
              <!-- Category & Status Badge -->
              <div class="flex items-center gap-2">
                <span class="bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300 px-2 py-0.5 rounded text-[10px] font-bold uppercase">
                  {{ post.category }}
                </span>
                <span 
                  :class="[
                    'px-2.5 py-0.5 rounded text-[10px] font-bold uppercase',
                    post.status === 'rejected' ? 'bg-red-100 text-red-700 dark:bg-red-900/20 dark:text-red-400' : 'bg-amber-100 text-amber-700 dark:bg-amber-900/20 dark:text-amber-400'
                  ]"
                >
                  {{ post.status }}
                </span>
              </div>
            </div>

            <!-- Body -->
            <div class="p-4 grid grid-cols-1 md:grid-cols-3 gap-6">
              <!-- Post content preview -->
              <div class="md:col-span-2 space-y-3">
                <h3 class="font-extrabold text-gray-900 dark:text-white text-base">{{ post.title }}</h3>
                <p class="text-sm text-gray-600 dark:text-gray-300 whitespace-pre-wrap leading-relaxed">{{ post.content }}</p>
                <div v-if="post.coverImage" class="w-full rounded-xl overflow-hidden bg-gray-100 dark:bg-gray-900 mt-2 flex justify-center">
                  <img loading="lazy" :src="getFileUrl(post.coverImage)" alt="Cover" class="w-full h-auto max-h-[400px] object-contain" />
                </div>
              </div>

              <!-- AI Evaluation Scores -->
              <div class="p-4 bg-gray-50 dark:bg-gray-800/40 rounded-2xl border border-gray-100 dark:border-gray-700/50 space-y-3">
                <h5 class="text-xs font-bold text-gray-400 uppercase tracking-wider flex items-center gap-1.5">
                  <span class="material-symbols-outlined text-[16px] text-primary">psychology</span>
                  {{ $t('moderation.ai_report', 'AI Moderation Report') }}
                </h5>
                <div class="space-y-2">
                  <div 
                    v-for="(score, label) in parseLogs(post.moderationLog)" 
                    :key="label"
                    class="space-y-1"
                  >
                    <div class="flex justify-between text-[11px]">
                      <span class="font-semibold text-gray-700 dark:text-gray-300 capitalize">{{ label.replace('_', ' ') }}</span>
                      <span :class="score >= 0.6 ? 'text-red-500 font-bold' : 'text-gray-400'">{{ (score * 100).toFixed(1) }}%</span>
                    </div>
                    <div class="w-full h-1.5 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
                      <div 
                        class="h-full rounded-full transition-all duration-300"
                        :class="score >= 0.6 ? 'bg-red-500' : 'bg-primary'"
                        :style="{ width: `${score * 100}%` }"
                      ></div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <!-- Footer Actions -->
            <div class="px-4 py-3 bg-gray-50/50 dark:bg-gray-800/20 border-t border-gray-100 dark:border-gray-700/50 flex justify-end gap-3">
              <button 
                @click="rejectPost(post.id)"
                class="px-4 py-2 bg-red-50 hover:bg-red-100 dark:bg-red-950/20 dark:hover:bg-red-950/40 text-red-600 dark:text-red-400 rounded-xl text-xs font-bold cursor-pointer border-none transition-colors"
              >
                {{ $t('moderation.reject', 'Reject & Hide') }}
              </button>
              <button 
                @click="approvePost(post.id)"
                class="px-4 py-2 bg-primary hover:bg-primary-dark text-white rounded-xl text-xs font-bold cursor-pointer border-none transition-colors"
              >
                {{ $t('moderation.approve', 'Approve & Publish') }}
              </button>
            </div>
          </div>
        </div>
      </div>

      <!-- Tab: Post Announcement -->
      <div v-if="activeTab === 'announcement'" class="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-sm border border-gray-100 dark:border-gray-700/50 max-w-2xl mx-auto">
        <h3 class="text-base font-extrabold text-gray-900 dark:text-white mb-4">{{ $t('moderation.create_announcement', 'Create Official Announcement') }}</h3>
        
        <form @submit.prevent="submitAnnouncement" class="space-y-4">
          <!-- Title -->
          <div class="space-y-1">
            <label class="text-xs font-bold text-gray-400 uppercase">{{ $t('community.title', 'Title') }}</label>
            <input
              v-model="announcement.title"
              type="text"
              required
              placeholder="Enter official announcement title..."
              class="w-full px-4 py-2.5 bg-gray-50 dark:bg-gray-700 border border-transparent rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary text-gray-900 dark:text-white"
            />
          </div>

          <!-- Content -->
          <div class="space-y-1">
            <label class="text-xs font-bold text-gray-400 uppercase">{{ $t('community.content', 'Content') }}</label>
            <textarea
              v-model="announcement.content"
              required
              rows="6"
              placeholder="Provide official announcement details..."
              class="w-full px-4 py-2.5 bg-gray-50 dark:bg-gray-700 border border-transparent rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary text-gray-900 dark:text-white resize-none"
            ></textarea>
          </div>

          <!-- Image Upload / Preview -->
          <div class="space-y-2">
            <label class="text-xs font-bold text-gray-400 uppercase">{{ $t('community.image', 'Cover Image') }}</label>
            
            <div v-if="announcement.coverImage" class="relative rounded-xl overflow-hidden border border-gray-200 dark:border-gray-700 max-h-[400px] flex justify-center bg-gray-100 dark:bg-gray-900">
              <img loading="lazy" :src="getFileUrl(announcement.coverImage)" class="w-full h-auto max-h-[400px] object-contain" />
              <button 
                type="button"
                @click="removeImage"
                class="absolute top-2 right-2 w-8 h-8 bg-black/50 hover:bg-black/70 text-white rounded-full flex items-center justify-center transition-colors border-none cursor-pointer"
              >
                <span class="material-symbols-outlined text-[18px]">close</span>
              </button>
            </div>
            
            <div v-else class="relative">
              <input
                type="file"
                accept="image/*"
                @change="handleImageSelect"
                class="hidden"
                id="announcement-image-upload"
              />
              <label 
                for="announcement-image-upload"
                class="flex flex-col items-center justify-center w-full h-32 px-4 py-4 border-2 border-dashed border-gray-300 dark:border-gray-600 rounded-xl bg-gray-50 dark:bg-gray-700/50 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors cursor-pointer"
              >
                <div v-if="uploadingImage" class="flex flex-col items-center justify-center gap-2">
                  <div class="w-6 h-6 rounded-full border-2 border-primary border-t-transparent animate-spin"></div>
                  <span class="text-xs text-gray-500">{{ $t('community.uploading', 'Uploading...') }}</span>
                </div>
                <div v-else class="flex flex-col items-center justify-center gap-2 text-gray-500 dark:text-gray-400">
                  <span class="material-symbols-outlined text-[28px]">add_photo_alternate</span>
                  <span class="text-xs font-medium">{{ $t('community.upload_image', 'Click to upload an image') }}</span>
                </div>
              </label>
            </div>
          </div>

          <!-- Action Buttons -->
          <div class="flex justify-end gap-3 pt-2">
            <button
              type="submit"
              :disabled="submittingAnnouncement"
              class="px-6 py-2.5 bg-primary hover:bg-primary-dark disabled:bg-gray-300 text-white rounded-xl text-xs font-bold transition-all border-none cursor-pointer flex items-center justify-center gap-1.5 shadow-sm shadow-primary/20"
            >
              <div v-if="submittingAnnouncement" class="w-3.5 h-3.5 rounded-full border-2 border-white border-t-transparent animate-spin"></div>
              <span>{{ $t('moderation.publish_announcement', 'Publish Announcement') }}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  </ResponsiveLayout>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue';
import { useIntersectionObserver } from '@vueuse/core';
import Swal from 'sweetalert2';

const Toast = Swal.mixin({
  background: '#1f2937',
  color: '#f9fafb',
  confirmButtonColor: '#3b82f6',
  cancelButtonColor: '#ef4444',
  customClass: {
    popup: 'border border-gray-700 shadow-2xl rounded-2xl'
  }
});
import { useI18n } from 'vue-i18n';
import { useAuthStore } from '@/stores/auth';
import api, { getFileUrl } from '@/services/api';
import ResponsiveLayout from '@/components/common/ResponsiveLayout.vue';
import PostFeedList from '@/components/community/PostFeedList.vue';
import { useStaffDashboard } from '@/composables/staff/useStaffDashboard';

const { t } = useI18n();
const { navigation, bottomNavigation } = useStaffDashboard();
const authStore = useAuthStore();

const activeTab = ref('feed');
const flaggedPosts = ref([]);
const loading = ref(true);
const refreshTrigger = ref(0);

const announcement = reactive({
  title: '',
  content: '',
  coverImage: ''
});
const submittingAnnouncement = ref(false);
const uploadingImage = ref(false);

// Functions
const loadModerationQueue = async () => {
  loading.value = true;
  try {
    const res = await api.get('/posts/moderation');
    if (res.data.success) {
      flaggedPosts.value = res.data.data.posts;
    }
  } catch (error) {
    console.error('Failed to load moderation queue:', error);
  } finally {
    loading.value = false;
  }
};

const approvePost = async (postId) => {
  if (!confirm('Approve this post for general publication?')) return;
  try {
    const res = await api.put(`/posts/${postId}/approve`);
    if (res.data.success) {
      loadModerationQueue();
    }
  } catch (error) {
    console.error('Approve post error:', error);
  }
};

const rejectPost = async (postId) => {
  if (!confirm('Reject this post? It will remain hidden in database.')) return;
  try {
    const res = await api.put(`/posts/${postId}/reject`);
    if (res.data.success) {
      loadModerationQueue();
    }
  } catch (error) {
    console.error('Reject post error:', error);
  }
};

const handleImageSelect = async (event) => {
  const file = event.target.files[0];
  if (!file) return;

  if (file.size > 10 * 1024 * 1024) {
    Toast.fire({ icon: 'error', title: t('common.error'), text: t('community.file_too_large', 'File is too large (max 10MB)') });
    return;
  }

  const formData = new FormData();
  formData.append('image', file);

  uploadingImage.value = true;
  try {
    const res = await api.post('/upload/community', formData, {
      headers: {
        'Content-Type': 'multipart/form-data'
      }
    });
    
    if (res.data.success) {
      announcement.coverImage = res.data.url;
    }
  } catch (error) {
    console.error('Image upload error:', error);
    Toast.fire({ icon: 'error', title: t('common.error'), text: t('community.upload_failed', 'Failed to upload image. Please try again.') });
  } finally {
    uploadingImage.value = false;
    event.target.value = ''; // Reset input
  }
};

const removeImage = () => {
  announcement.coverImage = '';
};

const submitAnnouncement = async () => {
  submittingAnnouncement.value = true;
  try {
    const campus = authStore.user?.campus || 'HCM';
    const payload = {
      ...announcement,
      campus,
      category: 'general' // Official announcements category
    };
    const res = await api.post(`/posts/${campus}`, payload);
    if (res.data.success) {
      Toast.fire({ icon: 'success', title: t('common.success'), text: t('community.announcement_posted', 'Announcement posted successfully!') });
      announcement.title = '';
      announcement.content = '';
      announcement.coverImage = '';
      activeTab.value = 'feed';
      refreshTrigger.value++;
    }
  } catch (error) {
    console.error('Announcement posting error:', error);
    Toast.fire({ icon: 'error', title: t('common.error'), text: error.response?.data?.message || t('community.post_failed', 'Failed to post announcement.') });
  } finally {
    submittingAnnouncement.value = false;
  }
};

const parseLogs = (logString) => {
  if (!logString) return {};
  try {
    return JSON.parse(logString);
  } catch {
    return {};
  }
};

const formatDate = (dateString) => {
  const date = new Date(dateString);
  return date.toLocaleDateString(t('locale', 'en-US'), {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });
};

onMounted(() => {
  loadModerationQueue();
});
</script>
