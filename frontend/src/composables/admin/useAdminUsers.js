import { ref, onMounted, watch } from 'vue';
import api from '@/services/api';
import { useToast } from 'vue-toastification';
import { debounce } from '@/utils/helpers';

export function useAdminUsers() {
  const toast = useToast();

  const users = ref([]);
  const loading = ref(true);
  const searchQuery = ref('');
  const filterRole = ref('');

  // Add Staff State
  const showAddStaffModal = ref(false);
  const isAddingStaff = ref(false);
  const addStaffForm = ref({
    fullName: '',
    email: ''
  });

  const pagination = ref({
    current: 1,
    total: 1,
    count: 0,
    totalItems: 0
  });

  const closeAddStaffModal = () => {
    showAddStaffModal.value = false;
    addStaffForm.value = { fullName: '', email: '' }; // Reset form
  };

  const loadUsers = async (page = 1) => {
    loading.value = true;
    try {
      const params = {
        page,
        limit: 20
      };
      
      if (searchQuery.value) params.search = searchQuery.value;
      if (filterRole.value) params.role = filterRole.value;

      const response = await api.get('/admin/users', { params });
      if (response.data.success) {
        users.value = response.data.data.users;
        pagination.value = response.data.data.pagination;
      }
    } catch (error) {
      console.error('Error loading users:', error);
      toast.error('Failed to load accounts list');
    } finally {
      loading.value = false;
    }
  };

  const updateUserRole = async (userId, newRole) => {
    try {
        const response = await api.patch(`/admin/users/${userId}/role`, { role: newRole });
        if (response.data.success) {
            toast.success(response.data.message || `Promoted to ${newRole}`);
        }
    } catch (error) {
       console.error('Error updating user role:', error);
       toast.error(error.response?.data?.message || 'Failed to update user role');
       loadUsers(pagination.value.current); // Revert UI
    }
  };

  const handleAddStaff = async () => {
    isAddingStaff.value = true;
    try {
      const response = await api.post('/admin/users/staff', addStaffForm.value);
      if (response.data.success) {
        toast.success(response.data.message || 'Staff account created successfully');
        closeAddStaffModal();
        loadUsers(1); // Refresh the list from the first page
      }
    } catch (error) {
      console.error('Error creating staff account:', error);
      toast.error(error.response?.data?.message || 'Failed to create staff account');
    } finally {
      isAddingStaff.value = false;
    }
  };

  const loadPage = (page) => {
    if (page >= 1 && page <= pagination.value.total) {
      loadUsers(page);
    }
  };

  const debouncedSearch = debounce(() => {
    loadUsers(1);
  }, 350);

  // Watchers
  watch([searchQuery, filterRole], () => {
    debouncedSearch();
  });

  onMounted(() => {
    loadUsers();
  });

  return {
    users,
    loading,
    searchQuery,
    filterRole,
    showAddStaffModal,
    isAddingStaff,
    addStaffForm,
    pagination,
    closeAddStaffModal,
    loadUsers,
    updateUserRole,
    handleAddStaff,
    loadPage
  };
}
