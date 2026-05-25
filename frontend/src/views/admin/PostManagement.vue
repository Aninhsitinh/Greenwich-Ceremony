<template>
  <ResponsiveLayout :navigation="navigation" :bottom-navigation="bottomNavigation" page-title="Posts">
    <div class="w-full max-w-7xl mx-auto px-4 py-6 space-y-6">
      <div class="flex justify-between items-center">
        <div>
          <h1 class="text-2xl font-bold text-gray-900 dark:text-white">Post Management</h1>
          <p class="text-sm text-gray-500 dark:text-gray-400">Manage news and activity posts</p>
        </div>
        <button
          @click="openModal()"
          class="flex items-center gap-2 px-4 py-2 bg-gray-900 dark:bg-white text-white dark:text-gray-900 rounded-lg hover:bg-gray-800 dark:hover:bg-gray-100 transition-colors"
        >
          <span class="material-symbols-outlined">add</span>
          New Post
        </button>
      </div>

      <!-- Posts List -->
      <div v-if="loading" class="flex justify-center py-12">
        <div class="w-8 h-8 border-4 border-gray-200 border-t-gray-900 rounded-full animate-spin"></div>
      </div>

      <EmptyState 
        v-else-if="posts.length === 0" 
        icon="article" 
        title="No Posts Yet" 
        description="Start by creating your first post."
      />

      <div v-else class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <div
          v-for="post in posts"
          :key="post.id"
          class="glass-card overflow-hidden border-transparent hover:shadow-premium transition-shadow group flex flex-col cursor-pointer"
          @click="openModal(post)"
        >
          <!-- Image Cover -->
          <div class="h-48 bg-gray-200 dark:bg-gray-700 relative overflow-hidden">
            <img
              v-if="post.coverImage && post.coverImage !== 'default-post.jpg'"
              :src="post.coverImage"
              class="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
              alt="Post cover"
            />
            <div v-else class="w-full h-full flex items-center justify-center text-gray-400">
              <span class="material-symbols-outlined text-4xl">image</span>
            </div>
            
            <div class="absolute top-2 right-2 flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
              <button
                @click.stop="openModal(post)"
                class="p-2 bg-white/90 dark:bg-gray-800/90 backdrop-blur rounded-lg hover:text-blue-600 transition-colors"
                title="Edit"
              >
                <span class="material-symbols-outlined text-sm">edit</span>
              </button>
              <button
                @click.stop="deletePost(post.id)"
                class="p-2 bg-white/90 dark:bg-gray-800/90 backdrop-blur rounded-lg hover:text-red-600 transition-colors"
                title="Delete"
              >
                <span class="material-symbols-outlined text-sm">delete</span>
              </button>
            </div>
          </div>

          <div class="p-5 flex-1 flex flex-col justify-between">
            <div>
              <div class="flex items-center gap-2 mb-3">
                <span class="px-2 py-1 bg-gray-100 dark:bg-gray-700 rounded text-xs text-gray-600 dark:text-gray-300">
                  {{ formatDate(post.createdAt) }}
                </span>
              </div>
              <h3 class="text-lg font-bold text-gray-900 dark:text-white mb-2 line-clamp-2">{{ post.title }}</h3>
              <p class="text-sm text-gray-600 dark:text-gray-400 line-clamp-3 mb-4">{{ post.summary }}</p>
            </div>
            <div class="flex items-center gap-2 text-xs text-gray-500 dark:text-gray-400 pt-2 border-t border-gray-100 dark:border-gray-800/50">
              <span class="material-symbols-outlined text-sm">person</span>
              {{ post.author?.fullName || 'Admin' }}
            </div>
          </div>
        </div>
      </div>

      <!-- Create/Edit Form Modal -->
      <PostFormModal
        v-model="form"
        :show="showModal"
        :is-editing="isEditing"
        :saving="saving"
        :uploading="uploading"
        @close="closeModal"
        @submit="savePost"
        @upload="handleImageUpload"
      />
    </div>
  </ResponsiveLayout>
</template>

<script setup>
import { useAdminPosts } from '@/composables/admin/useAdminPosts';
import ResponsiveLayout from '@/components/common/ResponsiveLayout.vue';
import EmptyState from '@/components/common/EmptyState.vue';
import PostFormModal from '@/components/admin/PostFormModal.vue';

const navigation = [
  { label: 'Accounts', path: '/admin/users', icon: 'manage_accounts' },
  { label: 'Students', path: '/admin/students', icon: 'group' },
  { label: 'Registrations', path: '/admin/registrations', icon: 'how_to_reg' },
  { label: 'Tickets', path: '/admin/tickets', icon: 'confirmation_number' },
  { label: 'Seats', path: '/admin/seats', icon: 'event_seat' },
  { label: 'Posts', path: '/admin/posts', icon: 'article' },
  { label: 'Audit Logs', path: '/admin/audit-logs', icon: 'policy' },
  { label: 'Settings', path: '/admin/settings', icon: 'settings' },
];

const bottomNavigation = [
  { label: 'Accounts', path: '/admin/users', icon: 'manage_accounts' },
  { label: 'Students', path: '/admin/students', icon: 'group' },
  { label: 'Posts', path: '/admin/posts', icon: 'article' },
  { label: 'Audit Logs', path: '/admin/audit-logs', icon: 'policy' },
  { label: 'Settings', path: '/admin/settings', icon: 'settings' },
];

const formatDate = (dateString) => {
  return new Date(dateString).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  });
};

const {
  posts,
  loading,
  saving,
  showModal,
  isEditing,
  uploading,
  form,
  openModal,
  closeModal,
  handleImageUpload,
  savePost,
  deletePost
} = useAdminPosts();
</script>
