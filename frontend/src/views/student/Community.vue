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

      <!-- Category Filter Bar -->
      <div class="flex gap-2 overflow-x-auto py-1 no-scrollbar">
        <button
          v-for="cat in categories"
          :key="cat.value"
          @click="activeCategory = cat.value"
          :class="[
            'px-4 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition-all border-none outline-none cursor-pointer',
            activeCategory === cat.value
              ? 'bg-primary text-white shadow-sm shadow-primary/20'
              : 'bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400 hover:bg-gray-200 dark:hover:bg-gray-700'
          ]"
        >
          {{ cat.label }}
        </button>
      </div>

      <!-- Feed List -->
      <div v-if="loading" class="flex flex-col items-center justify-center p-12 space-y-3">
        <div class="w-8 h-8 rounded-full border-4 border-primary border-t-transparent animate-spin"></div>
        <p class="text-sm text-gray-400">{{ $t('common.loading', 'Loading...') }}</p>
      </div>

      <div v-else-if="posts.length === 0" class="bg-white dark:bg-gray-800 rounded-2xl p-8 text-center border border-gray-100 dark:border-gray-700/50">
        <span class="material-symbols-outlined text-5xl text-gray-300 dark:text-gray-600 mb-3">feed</span>
        <p class="text-gray-500 dark:text-gray-400 text-sm">{{ $t('community.no_posts', 'No posts found in this category yet.') }}</p>
      </div>

      <div v-else class="space-y-6">
        <div 
          v-for="post in posts" 
          :key="post.id" 
          class="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700/50 overflow-hidden transition-all duration-300 hover:shadow-md"
        >
          <!-- Post Author Header -->
          <div class="p-4 flex items-center justify-between border-b border-gray-50 dark:border-gray-700/50">
            <div class="flex items-center gap-3">
              <div class="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center text-primary font-bold overflow-hidden">
                <img v-if="post.author?.profilePhoto" :src="getFileUrl(post.author.profilePhoto)" alt="Avatar" class="w-full h-full object-cover" />
                <span v-else>{{ post.author?.fullName?.charAt(0).toUpperCase() }}</span>
              </div>
              <div>
                <div class="flex items-center gap-1.5">
                  <h4 class="font-bold text-gray-900 dark:text-white text-sm">{{ post.author?.fullName }}</h4>
                  <span 
                    v-if="post.author?.role === 'staff' || post.author?.role === 'admin'"
                    class="bg-blue-50 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400 px-1.5 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider"
                  >
                    {{ post.author.role }}
                  </span>
                </div>
                <p class="text-[11px] text-gray-400">{{ formatDate(post.createdAt) }}</p>
              </div>
            </div>
            <!-- Category Badge -->
            <span class="bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300 px-2.5 py-1 rounded-full text-[10px] font-semibold uppercase tracking-wider">
              {{ getCategoryLabel(post.category) }}
            </span>
          </div>

          <!-- Cover Image -->
          <div v-if="post.coverImage" class="w-full overflow-hidden bg-gray-100 dark:bg-gray-900 flex justify-center mt-2">
            <img :src="getFileUrl(post.coverImage)" alt="Cover" class="w-full h-auto max-h-[500px] object-contain" />
          </div>

          <!-- Post Content -->
          <div class="p-4 space-y-2">
            <h3 class="font-extrabold text-gray-900 dark:text-white text-base leading-snug">{{ post.title }}</h3>
            <p class="text-sm text-gray-600 dark:text-gray-300 leading-relaxed whitespace-pre-wrap">{{ post.content }}</p>
          </div>

          <!-- Post Actions Bar -->
          <div class="px-4 py-3 bg-gray-50/50 dark:bg-gray-800/40 border-t border-gray-50 dark:border-gray-700/50 flex items-center gap-6">
            <button 
              @click="toggleLike(post)"
              :class="[
                'flex items-center gap-1.5 text-xs font-semibold cursor-pointer border-none bg-transparent transition-colors',
                isLikedByUser(post) ? 'text-red-500' : 'text-gray-500 hover:text-red-500'
              ]"
            >
              <span class="material-symbols-outlined text-[18px] leading-none">
                {{ isLikedByUser(post) ? 'favorite' : 'favorite_border' }}
              </span>
              <span>{{ post.likes?.length || 0 }}</span>
            </button>

            <button 
              @click="toggleComments(post.id)"
              class="flex items-center gap-1.5 text-xs text-gray-500 hover:text-primary cursor-pointer border-none bg-transparent transition-colors"
            >
              <span class="material-symbols-outlined text-[18px] leading-none">comment</span>
              <span>{{ post._count?.comments || 0 }}</span>
            </button>
          </div>

          <!-- Comments Drawer/Section -->
          <div v-if="expandedComments[post.id]" class="p-4 bg-gray-50 dark:bg-gray-800/20 border-t border-gray-100 dark:border-gray-700/50 space-y-4">
            <!-- Comment Input -->
            <form @submit.prevent="submitComment(post.id)" class="flex gap-2">
              <input
                v-model="newCommentTexts[post.id]"
                type="text"
                :placeholder="$t('community.add_comment', 'Write a comment...')"
                class="flex-1 px-4 py-2 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent text-gray-900 dark:text-white"
              />
              <button 
                type="submit" 
                :disabled="!newCommentTexts[post.id]?.trim()"
                class="px-4 py-2 bg-primary hover:bg-primary-dark disabled:bg-gray-300 text-white rounded-xl text-xs font-bold transition-all border-none cursor-pointer flex items-center justify-center"
              >
                <span class="material-symbols-outlined text-[16px]">send</span>
              </button>
            </form>

            <!-- Comments List -->
            <div v-if="loadingComments[post.id]" class="flex justify-center py-2">
              <div class="w-5 h-5 rounded-full border-2 border-primary border-t-transparent animate-spin"></div>
            </div>

            <div v-else-if="postComments[post.id]?.length === 0" class="text-center py-2 text-xs text-gray-400">
              {{ $t('community.first_comment', 'Be the first to comment!') }}
            </div>

            <div v-else class="space-y-3 max-h-60 overflow-y-auto pr-1">
              <div 
                v-for="comment in postComments[post.id]" 
                :key="comment.id"
                class="flex gap-2.5 items-start"
              >
                <div class="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center text-primary font-bold overflow-hidden flex-shrink-0 text-xs">
                  <img v-if="comment.author?.profilePhoto" :src="getFileUrl(comment.author.profilePhoto)" alt="Avatar" class="w-full h-full object-cover" />
                  <span v-else>{{ comment.author?.fullName?.charAt(0).toUpperCase() }}</span>
                </div>
                <div class="flex-1 bg-white dark:bg-gray-800 p-2.5 rounded-xl border border-gray-100 dark:border-gray-700/50 shadow-sm relative group">
                  <div class="flex justify-between items-center mb-0.5">
                    <div class="flex items-center gap-1">
                      <span class="font-bold text-[12px] text-gray-900 dark:text-white">{{ comment.author?.fullName }}</span>
                      <span 
                        v-if="comment.author?.role === 'staff' || comment.author?.role === 'admin'"
                        class="bg-blue-50 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400 px-1 py-0.2 rounded text-[8px] font-bold uppercase"
                      >
                        {{ comment.author.role }}
                      </span>
                    </div>
                    <span class="text-[9px] text-gray-400">{{ formatDate(comment.createdAt) }}</span>
                  </div>
                  <p class="text-xs text-gray-600 dark:text-gray-300 leading-normal">{{ comment.content }}</p>
                  
                  <!-- Delete comment button for owner or staff -->
                  <button 
                    v-if="comment.authorId === user.id || user.role === 'staff' || user.role === 'admin'"
                    @click="deleteComment(post.id, comment.id)"
                    class="absolute right-2 top-2 hidden group-hover:block text-gray-400 hover:text-red-500 bg-transparent border-none cursor-pointer outline-none"
                  >
                    <span class="material-symbols-outlined text-[14px]">delete</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Create Post Dialog Modal -->
    <div 
      v-if="showCreateModal" 
      class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm transition-all duration-300"
    >
      <div class="bg-white dark:bg-gray-800 rounded-3xl w-full max-w-lg overflow-hidden shadow-2xl border border-gray-100 dark:border-gray-700/50 animate-scaleUp">
        <!-- Modal Header -->
        <div class="px-6 py-4 border-b border-gray-100 dark:border-gray-700/50 flex items-center justify-between">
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
        <form @submit.prevent="submitPost" class="p-6 space-y-4">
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
            <label class="text-xs font-bold text-gray-400 uppercase">{{ $t('community.image', 'Cover Image') }}</label>
            
            <div v-if="newPost.coverImage" class="relative rounded-xl overflow-hidden border border-gray-200 dark:border-gray-700 max-h-[400px] flex justify-center bg-gray-100 dark:bg-gray-900">
              <img :src="getFileUrl(newPost.coverImage)" class="w-full h-auto max-h-[400px] object-contain" />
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
                id="post-image-upload"
              />
              <label 
                for="post-image-upload"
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

          <!-- Moderation warning messages -->
          <div v-if="moderationError" class="p-3.5 bg-red-50 dark:bg-red-950/20 border border-red-200 dark:border-red-900/50 rounded-xl flex items-start gap-2.5 text-red-700 dark:text-red-400 text-xs">
            <span class="material-symbols-outlined text-[18px]">warning</span>
            <div>
              <p class="font-bold mb-0.5">{{ $t('community.moderation_failed', 'Content Warning') }}</p>
              <p>{{ moderationError }}</p>
            </div>
          </div>

          <!-- Modal Action Buttons -->
          <div class="flex gap-3 justify-end pt-2">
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
import { ref, reactive, watch, onMounted, computed } from 'vue';
import { useI18n } from 'vue-i18n';
import { useAuthStore } from '@/stores/auth';
import { getFileUrl } from '@/services/api';
import api from '@/services/api';
import ResponsiveLayout from '@/components/common/ResponsiveLayout.vue';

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
  { path: '/student/profile', icon: 'person', label: t('student.nav_profile') }
]);

// Component State
const categories = [
  { value: 'all', label: t('community.cat_all', 'All Posts') },
  { value: 'general', label: t('community.cat_general', 'General') },
  { value: 'questions', label: t('community.cat_questions', 'Q&A') },
  { value: 'tips', label: t('community.cat_tips', 'Tips & Tricks') }
];

const activeCategory = ref('all');
const posts = ref([]);
const loading = ref(true);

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
  coverImage: ''
});

// Comments state
const expandedComments = ref({});
const postComments = ref({});
const loadingComments = ref({});
const newCommentTexts = ref({});

// Functions
const loadPosts = async () => {
  loading.value = true;
  try {
    const res = await api.get(`/posts?category=${activeCategory.value}`);
    if (res.data.success) {
      posts.value = res.data.data.posts;
    }
  } catch (error) {
    console.error('Failed to load posts:', error);
  } finally {
    loading.value = false;
  }
};

watch(activeCategory, () => {
  loadPosts();
});

const openCreateModal = () => {
  newPost.title = '';
  newPost.summary = '';
  newPost.content = '';
  newPost.category = 'general';
  newPost.coverImage = '';
  moderationError.value = '';
  uploadingImage.value = false;
  showCreateModal.value = true;
};

const closeCreateModal = () => {
  showCreateModal.value = false;
};

const handleImageSelect = async (event) => {
  const file = event.target.files[0];
  if (!file) return;

  if (file.size > 10 * 1024 * 1024) {
    alert(t('community.file_too_large', 'File is too large (max 10MB)'));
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
      newPost.coverImage = res.data.url;
    }
  } catch (error) {
    console.error('Image upload error:', error);
    alert(t('community.upload_failed', 'Failed to upload image. Please try again.'));
  } finally {
    uploadingImage.value = false;
    event.target.value = ''; // Reset input
  }
};

const removeImage = () => {
  newPost.coverImage = '';
};

const submitPost = async () => {
  submittingPost.value = true;
  moderationError.value = '';
  try {
    newPost.summary = newPost.content.substring(0, 100);
    const res = await api.post('/posts', newPost);
    if (res.data.success) {
      closeCreateModal();
      loadPosts();
    }
  } catch (error) {
    console.error('Create post error:', error);
    if (error.response?.data?.message) {
      moderationError.value = error.response.data.message;
    } else {
      moderationError.value = 'Failed to submit post. Please try again.';
    }
  } finally {
    submittingPost.value = false;
  }
};

const isLikedByUser = (post) => {
  if (!post.likes) return false;
  return post.likes.some(like => like.userId === user.value.id);
};

const toggleLike = async (post) => {
  try {
    const res = await api.post(`/posts/${post.id}/like`);
    if (res.data.success) {
      const liked = res.data.data.liked;
      if (!post.likes) post.likes = [];
      
      if (liked) {
        post.likes.push({ userId: user.value.id });
      } else {
        post.likes = post.likes.filter(like => like.userId !== user.value.id);
      }
    }
  } catch (error) {
    console.error('Toggle like error:', error);
  }
};

const toggleComments = async (postId) => {
  expandedComments.value[postId] = !expandedComments.value[postId];
  
  if (expandedComments.value[postId]) {
    loadComments(postId);
  }
};

const loadComments = async (postId) => {
  loadingComments.value[postId] = true;
  try {
    const res = await api.get(`/posts/${postId}`);
    if (res.data.success) {
      postComments.value[postId] = res.data.data.post.comments;
    }
  } catch (error) {
    console.error('Load comments error:', error);
  } finally {
    loadingComments.value[postId] = false;
  }
};

const submitComment = async (postId) => {
  const text = newCommentTexts.value[postId];
  if (!text || !text.trim()) return;

  try {
    const res = await api.post(`/posts/${postId}/comments`, { content: text.trim() });
    if (res.data.success) {
      newCommentTexts.value[postId] = '';
      loadComments(postId);
      // increment comment count locally
      const post = posts.value.find(p => p.id === postId);
      if (post && post._count) {
        post._count.comments++;
      }
    }
  } catch (error) {
    console.error('Submit comment error:', error);
    alert(error.response?.data?.message || 'Comment rejected due to content guidelines.');
  }
};

const deleteComment = async (postId, commentId) => {
  if (!confirm('Are you sure you want to delete this comment?')) return;
  
  try {
    const res = await api.delete(`/posts/${postId}/comments/${commentId}`);
    if (res.data.success) {
      loadComments(postId);
      const post = posts.value.find(p => p.id === postId);
      if (post && post._count && post._count.comments > 0) {
        post._count.comments--;
      }
    }
  } catch (error) {
    console.error('Delete comment error:', error);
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

const getCategoryLabel = (catVal) => {
  const cat = categories.find(c => c.value === catVal);
  return cat ? cat.label : catVal;
};

onMounted(() => {
  loadPosts();
});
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
