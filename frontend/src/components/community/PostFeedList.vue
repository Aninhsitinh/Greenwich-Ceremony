<template>
  <div class="space-y-6">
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
              <img loading="lazy" v-if="post.author?.profilePhoto" :src="getFileUrl(post.author.profilePhoto)" alt="Avatar" class="w-full h-full object-cover" />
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

        <!-- Cover Image & Multiple Images Gallery -->
        <div v-if="post.images && post.images.length > 0" class="relative group gallery-wrapper mt-2 bg-black overflow-hidden h-80 sm:h-96 md:h-[500px]">
          
          <!-- Prev Button -->
          <button v-if="post.images.length > 1" @click.stop="scrollGallery($event, -1)" 
            class="absolute left-3 top-1/2 -translate-y-1/2 z-10 w-10 h-10 rounded-full bg-black/50 hover:bg-black/80 text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity backdrop-blur-sm border border-white/20">
            <span class="material-symbols-outlined">chevron_left</span>
          </button>

          <!-- Next Button -->
          <button v-if="post.images.length > 1" @click.stop="scrollGallery($event, 1)" 
            class="absolute right-3 top-1/2 -translate-y-1/2 z-10 w-10 h-10 rounded-full bg-black/50 hover:bg-black/80 text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity backdrop-blur-sm border border-white/20">
            <span class="material-symbols-outlined">chevron_right</span>
          </button>

          <div class="gallery-scroll w-full h-full flex overflow-x-auto snap-x snap-mandatory no-scrollbar scroll-smooth">
            <div v-for="(img, idx) in post.images" :key="idx" class="w-full h-full shrink-0 snap-center relative flex items-center justify-center">
              <img loading="lazy" :src="getFileUrl(img)" class="w-full h-full object-contain cursor-pointer" @click="openLightbox(post.images, idx)" />
              <div v-if="post.images.length > 1" class="absolute top-4 right-4 bg-black/60 text-white text-xs font-bold px-3 py-1 rounded-full backdrop-blur-md border border-white/10 z-10">
                {{ idx + 1 }} / {{ post.images.length }}
              </div>
            </div>
          </div>
        </div>
        <div v-else-if="post.coverImage && post.coverImage !== 'default-post.jpg'" class="w-full overflow-hidden bg-black flex justify-center mt-2 h-80 sm:h-96 md:h-[500px]">
          <img loading="lazy" :src="getFileUrl(post.coverImage)" alt="Cover" class="w-full h-full object-contain cursor-pointer" @click="openLightbox([post.coverImage], 0)" />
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
                <img loading="lazy" v-if="comment.author?.profilePhoto" :src="getFileUrl(comment.author.profilePhoto)" alt="Avatar" class="w-full h-full object-cover" />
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
                  @click="requestDeleteComment(post.id, comment.id)"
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

    <!-- Delete Confirmation Modal -->
    <div v-if="deletePrompt.show" class="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div class="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-2xl max-w-sm w-full">
        <div class="w-12 h-12 bg-red-100 dark:bg-red-500/20 text-red-500 rounded-full flex items-center justify-center mb-4 mx-auto">
          <span class="material-symbols-outlined text-2xl">delete_forever</span>
        </div>
        <h3 class="text-xl font-bold text-center text-gray-900 dark:text-white mb-2">{{ $t('community.delete_title', 'Delete Comment?') }}</h3>
        <p class="text-center text-gray-500 dark:text-gray-400 mb-6 text-sm">
          {{ $t('community.delete_desc', 'Are you sure you want to delete this comment? This action cannot be undone.') }}
        </p>
        <div class="flex gap-3">
          <button @click="cancelDeleteComment" class="flex-1 py-2.5 px-4 rounded-xl font-bold text-sm bg-gray-100 text-gray-700 dark:bg-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors border-none cursor-pointer">
            {{ $t('common.cancel', 'Cancel') }}
          </button>
          <button @click="confirmDeleteComment" class="flex-1 py-2.5 px-4 rounded-xl font-bold text-sm bg-red-500 text-white hover:bg-red-600 transition-colors border-none cursor-pointer">
            {{ $t('common.delete', 'Delete') }}
          </button>
        </div>
      </div>
    </div>

    <!-- Image Lightbox Modal with Carousel -->
    <Teleport to="body">
      <div v-if="lightboxState.show" class="fixed inset-0 bg-black/80 z-[9999] flex items-center justify-center p-4 backdrop-blur-xl" @click="closeLightbox">
        <button @click.stop="closeLightbox" class="absolute top-4 right-4 w-10 h-10 bg-white/10 hover:bg-white/20 text-white rounded-full flex items-center justify-center transition-colors border border-white/20 z-20 cursor-pointer">
          <span class="material-symbols-outlined text-2xl">close</span>
        </button>

        <!-- Carousel Prev Button -->
        <button v-if="lightboxState.images.length > 1" @click.stop="prevImage" class="absolute left-4 top-1/2 -translate-y-1/2 w-12 h-12 bg-white/10 hover:bg-white/30 text-white rounded-full flex items-center justify-center transition-all border border-white/20 z-20 cursor-pointer backdrop-blur-lg">
          <span class="material-symbols-outlined text-3xl">chevron_left</span>
        </button>

        <img :src="getFileUrl(lightboxState.images[lightboxState.currentIndex])" class="max-w-full max-h-[95vh] object-contain rounded-lg shadow-2xl select-none relative z-10" @click.stop />

        <!-- Carousel Next Button -->
        <button v-if="lightboxState.images.length > 1" @click.stop="nextImage" class="absolute right-4 top-1/2 -translate-y-1/2 w-12 h-12 bg-white/10 hover:bg-white/30 text-white rounded-full flex items-center justify-center transition-all border border-white/20 z-20 cursor-pointer backdrop-blur-lg">
          <span class="material-symbols-outlined text-3xl">chevron_right</span>
        </button>
        
        <!-- Counter -->
        <div v-if="lightboxState.images.length > 1" class="absolute bottom-6 left-1/2 -translate-x-1/2 bg-black/60 text-white text-sm font-bold px-5 py-2 rounded-full backdrop-blur-md border border-white/10 z-20 shadow-lg">
          {{ lightboxState.currentIndex + 1 }} / {{ lightboxState.images.length }}
        </div>
      </div>
    </Teleport>

    <!-- AI Moderation Warning Modal -->
    <div v-if="warningPrompt.show" class="fixed inset-0 bg-black/60 backdrop-blur-md z-[100] flex items-center justify-center p-4">
      <div class="bg-white dark:bg-gray-800 rounded-3xl p-8 shadow-2xl max-w-sm w-full transform transition-all border border-red-100 dark:border-red-900/30 text-center relative overflow-hidden">
        <!-- Decorative bg -->
        <div class="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-red-500 to-orange-500"></div>
        
        <div class="w-16 h-16 bg-red-50 dark:bg-red-500/10 text-red-500 rounded-full flex items-center justify-center mb-5 mx-auto">
          <span class="material-symbols-outlined text-4xl">warning</span>
        </div>
        
        <h3 class="text-xl font-bold text-gray-900 dark:text-white mb-3">{{ $t('community.moderation_failed', 'Content Warning') }}</h3>
        <p class="text-gray-600 dark:text-gray-300 mb-8 text-[15px] leading-relaxed">
          {{ warningPrompt.message }}
        </p>
        
        <button @click="closeWarning" class="w-full py-3 px-4 rounded-xl font-bold text-sm bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-white hover:bg-gray-200 dark:hover:bg-gray-600 transition-all border-none cursor-pointer active:scale-95">
          {{ $t('common.got_it', 'Got it') }}
        </button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, watch, onMounted, onUnmounted, computed } from 'vue';
import { useI18n } from 'vue-i18n';
import { useAuthStore } from '@/stores/auth';
import api, { getFileUrl } from '@/services/api';
import socketService from '@/services/socketService';

const { t } = useI18n();
const authStore = useAuthStore();
const user = computed(() => authStore.user);

const props = defineProps({
  refreshTrigger: {
    type: Number,
    default: 0
  }
});

const categories = computed(() => [
  { value: 'all', label: t('community.cat_all', 'All Posts') },
  { value: 'general', label: t('community.cat_general', 'General') },
  { value: 'questions', label: t('community.cat_questions', 'Q&A') },
  { value: 'tips', label: t('community.cat_tips', 'Tips & Tricks') }
]);

const activeCategory = ref('all');
const posts = ref([]);
const loading = ref(true);

const expandedComments = ref({});
const postComments = ref({});
const loadingComments = ref({});
const newCommentTexts = ref({});
const deletePrompt = ref({ show: false, postId: null, commentId: null });
const warningPrompt = ref({ show: false, message: '' });

const closeWarning = () => {
  warningPrompt.value = { show: false, message: '' };
};

const lightboxState = ref({
  images: [],
  currentIndex: 0,
  show: false
});

const openLightbox = (images, index = 0) => {
  lightboxState.value = {
    images,
    currentIndex: index,
    show: true
  };
};

const closeLightbox = () => {
  lightboxState.value.show = false;
};

const nextImage = () => {
  if (lightboxState.value.currentIndex < lightboxState.value.images.length - 1) {
    lightboxState.value.currentIndex++;
  } else {
    lightboxState.value.currentIndex = 0;
  }
};

const prevImage = () => {
  if (lightboxState.value.currentIndex > 0) {
    lightboxState.value.currentIndex--;
  } else {
    lightboxState.value.currentIndex = lightboxState.value.images.length - 1;
  }
};

const scrollGallery = (event, direction) => {
  const wrapper = event.currentTarget.closest('.gallery-wrapper');
  if (wrapper) {
    const scrollContainer = wrapper.querySelector('.gallery-scroll');
    if (scrollContainer) {
      const scrollAmount = scrollContainer.clientWidth;
      scrollContainer.scrollBy({ left: scrollAmount * direction, behavior: 'smooth' });
    }
  }
};

const loadPosts = async () => {
  loading.value = true;
  try {
    const campus = user.value?.campus || 'HCM';
    const res = await api.get(`/posts/${campus}?category=${activeCategory.value}`);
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

watch(() => props.refreshTrigger, () => {
  loadPosts();
});

const isLikedByUser = (post) => {
  if (!post.likes || !user.value) return false;
  return post.likes.some(like => like.userId === user.value.id);
};

const toggleLike = async (post) => {
  if (!user.value) return;
  const currentlyLiked = isLikedByUser(post);
  
  // Optimistic UI update for instant feedback & prevent spam
  if (!post.likes) post.likes = [];
  
  if (currentlyLiked) {
    post.likes = post.likes.filter(like => like.userId !== user.value.id);
  } else {
    if (!post.likes.some(l => l.userId === user.value.id)) {
      post.likes.push({ userId: user.value.id });
    }
  }

  try {
    await api.post(`/posts/${post.id}/like`);
    // No need to update UI based on response to avoid race conditions
  } catch (error) {
    console.error('Toggle like error:', error);
    // Revert optimistic update
    if (currentlyLiked) {
      if (!post.likes.some(l => l.userId === user.value.id)) {
        post.likes.push({ userId: user.value.id });
      }
    } else {
      post.likes = post.likes.filter(like => like.userId !== user.value.id);
    }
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
    let msg = error.response?.data?.message || t('community.moderation_error_default', 'Bình luận của bạn bị từ chối do vi phạm tiêu chuẩn cộng đồng.');
    
    if (msg === 'MODERATION_REJECTED') {
      const label = error.response?.data?.data?.label || 'default';
      msg = t(`community.moderation_error_${label}`, t('community.moderation_error_default'));
    }
    
    warningPrompt.value = {
      show: true,
      message: msg
    };
  }
};

const requestDeleteComment = (postId, commentId) => {
  deletePrompt.value = { show: true, postId, commentId };
};

const cancelDeleteComment = () => {
  deletePrompt.value = { show: false, postId: null, commentId: null };
};

const confirmDeleteComment = async () => {
  const { postId, commentId } = deletePrompt.value;
  deletePrompt.value = { show: false, postId: null, commentId: null };
  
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
  const cat = categories.value.find(c => c.value === catVal);
  return cat ? cat.label : catVal;
};

const window = globalThis;

// WebSockets Handlers
const handleRealtimeLike = ({ postId, userId, liked }) => {
  const post = posts.value.find(p => p.id === postId);
  if (!post) return;
  
  if (!post.likes) post.likes = [];
  
  if (liked) {
    if (!post.likes.some(l => l.userId === userId)) {
       post.likes.push({ userId });
    }
  } else {
    post.likes = post.likes.filter(l => l.userId !== userId);
  }
};

const handleRealtimeComment = ({ postId, comment }) => {
  if (comment.authorId === user.value?.id) return; // we already handled our own locally

  const post = posts.value.find(p => p.id === postId);
  if (post && post._count) {
    if (postComments.value[postId]) {
      const exists = postComments.value[postId].some(c => c.id === comment.id);
      if (!exists) {
        postComments.value[postId].push(comment);
        post._count.comments++;
      }
    } else {
      post._count.comments++;
    }
  }
};

const handleRealtimeCommentDeleted = ({ postId, commentId }) => {
  const post = posts.value.find(p => p.id === postId);
  if (post && post._count) {
    if (postComments.value[postId]) {
       const initialLen = postComments.value[postId].length;
       postComments.value[postId] = postComments.value[postId].filter(c => c.id !== commentId);
       if (postComments.value[postId].length < initialLen && post._count.comments > 0) {
          post._count.comments--;
       }
    } else {
       if (post._count.comments > 0) post._count.comments--;
    }
  }
};

onMounted(() => {
  loadPosts();

  if (!socketService.isConnected() && authStore.token) {
    socketService.connect(authStore.token, user.value?.id);
  }

  socketService.on('post:like', handleRealtimeLike);
  socketService.on('post:comment', handleRealtimeComment);
  socketService.on('post:comment_deleted', handleRealtimeCommentDeleted);
});

onUnmounted(() => {
  socketService.off('post:like', handleRealtimeLike);
  socketService.off('post:comment', handleRealtimeComment);
  socketService.off('post:comment_deleted', handleRealtimeCommentDeleted);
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
</style>
