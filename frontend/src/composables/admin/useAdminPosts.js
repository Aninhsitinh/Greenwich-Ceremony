import { ref, computed, onMounted } from 'vue';
import api from '@/services/api';
import { useAuthStore } from '@/stores/auth';
import { useToast } from 'vue-toastification';
import { useConfirmDialog } from '@/composables/common/useConfirmDialog';

export function useAdminPosts() {
  const toast = useToast();
  const { confirm } = useConfirmDialog();
  const authStore = useAuthStore();
  const currentCampus = computed(() => authStore.user?.campus || 'HCM');

  const posts = ref([]);
  const loading = ref(true);
  const saving = ref(false);
  const showModal = ref(false);
  const isEditing = ref(false);
  const uploading = ref(false);

  const form = ref({
    id: null,
    title: '',
    summary: '',
    content: '',
    coverImage: ''
  });

  const fetchPosts = async () => {
    try {
      loading.value = true;
      const response = await api.get(`/posts/${currentCampus.value}?allStatus=true`);
      if (response.data.success) {
        posts.value = response.data.data.posts;
      }
    } catch (error) {
      console.error('Failed to fetch posts:', error);
      toast.error('Failed to fetch posts list');
    } finally {
      loading.value = false;
    }
  };

  const openModal = (post = null) => {
    if (post) {
      isEditing.value = true;
      form.value = { ...post };
    } else {
      isEditing.value = false;
      form.value = { id: null, title: '', summary: '', content: '', coverImage: '' };
    }
    showModal.value = true;
  };

  const closeModal = () => {
    showModal.value = false;
  };

  const handleImageUpload = async (event) => {
    const file = event.target.files[0];
    if (!file) return;

    // Validate size (5MB)
    if (file.size > 5 * 1024 * 1024) {
      toast.error('File size exceeds 5MB limit.');
      return;
    }

    try {
      uploading.value = true;
      const formData = new FormData();
      formData.append('image', file);
      
      const response = await api.post('/upload', formData, {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      });

      if (response.data.success) {
        form.value.coverImage = response.data.url;
        toast.success('Image uploaded successfully');
      }
    } catch (error) {
      console.error('Upload failed:', error);
      toast.error('Failed to upload image. Please try again.');
    } finally {
      uploading.value = false;
      // Reset input value to allow re-selecting same file
      event.target.value = '';
    }
  };

  const savePost = async () => {
    try {
      saving.value = true;
      if (isEditing.value) {
        await api.put(`/posts/${form.value.id}`, form.value);
        toast.success('Post updated successfully');
      } else {
        await api.post(`/posts/${currentCampus.value}`, {
          ...form.value,
          campus: currentCampus.value
        });
        toast.success(`Bài viết cơ sở ${currentCampus.value} đã được xuất bản!`);
      }
      await fetchPosts();
      closeModal();
    } catch (error) {
      console.error('Failed to save post:', error);
      toast.error(error.response?.data?.message || 'Failed to save post');
    } finally {
      saving.value = false;
    }
  };

  const deletePost = async (id) => {
    const confirmed = await confirm({
      title: 'Delete Post?',
      message: 'Are you sure you want to delete this post? This action cannot be undone.',
      confirmLabel: 'Delete',
      variant: 'danger'
    });
    if (!confirmed) return;
    
    try {
      await api.delete(`/posts/${id}`);
      toast.success('Post deleted successfully');
      await fetchPosts();
    } catch (error) {
      console.error('Failed to delete post:', error);
      toast.error('Failed to delete post');
    }
  };

  onMounted(() => {
    fetchPosts();
  });

  return {
    posts,
    loading,
    saving,
    showModal,
    isEditing,
    uploading,
    form,
    currentCampus,
    fetchPosts,
    openModal,
    closeModal,
    handleImageUpload,
    savePost,
    deletePost
  };
}
