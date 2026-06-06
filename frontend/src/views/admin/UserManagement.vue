<template>
  <ResponsiveLayout :navigation="navigation" :bottom-navigation="bottomNavigation" page-title="Accounts">
    <div class="w-full max-w-7xl mx-auto px-4 py-6 space-y-6">
      <div class="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 class="text-2xl font-bold tracking-tight text-gray-900 dark:text-white">Accounts</h1>
          <p class="text-sm text-gray-500 dark:text-gray-400 mt-1">Manage user roles and monitor accounts.</p>
        </div>
        <button 
          @click="showAddStaffModal = true"
          class="bg-primary hover:bg-primary/90 text-white px-4 py-2 rounded-lg font-medium transition-colors flex items-center gap-2"
        >
          <span class="material-symbols-outlined text-sm">person_add</span>
          Add Staff
        </button>
      </div>

      <!-- Filters and Search -->
      <div class="rounded-[2rem] p-4 border border-gray-200/60 dark:border-white/10 bg-white/60 dark:bg-white/[0.03] backdrop-blur-3xl shadow-[0_4px_20px_rgb(0,0,0,0.03)] dark:shadow-[0_10px_30px_rgba(0,0,0,0.2)]">
        <div class="flex flex-col sm:flex-row gap-4">
          <div class="flex-1 relative">
            <span class="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">search</span>
            <input
              v-model="searchQuery"
              type="text"
              placeholder="Search by name, email, or student ID..."
              class="w-full pl-10 pr-4 py-2 bg-gray-50 dark:bg-gray-700/50 border border-gray-200 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-primary focus:border-primary transition-colors text-sm dark:text-white"
            />
          </div>
          
          <div class="flex items-center gap-4 sm:w-auto w-full">
            <select
              v-model="filterRole"
              class="px-4 py-2 bg-gray-50 flex-1 dark:bg-gray-700/50 border border-gray-200 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-primary focus:border-primary transition-colors text-sm dark:text-white"
            >
              <option value="">All Roles</option>
              <option value="student">Student</option>
              <option value="staff">Staff</option>
              <option value="admin">Admin</option>
            </select>
          </div>
        </div>
      </div>

      <!-- Loading State (Skeleton) -->
      <div v-if="loading" class="rounded-[2.5rem] border border-gray-200/60 dark:border-white/10 bg-white/60 dark:bg-white/[0.03] backdrop-blur-3xl shadow-[0_8px_30px_rgb(0,0,0,0.04)] dark:shadow-[0_20px_50px_rgba(0,0,0,0.3)] overflow-hidden p-6 space-y-4">
        <div v-for="i in 5" :key="i" class="flex items-center gap-4">
          <SkeletonLoader variant="circle" width="40px" height="40px" class="opacity-70" />
          <div class="flex-1 space-y-2">
            <SkeletonLoader variant="rect" width="30%" height="16px" class="opacity-70" />
            <SkeletonLoader variant="rect" width="20%" height="12px" class="opacity-50" />
          </div>
          <SkeletonLoader variant="rect" width="10%" height="24px" class="opacity-60 hidden md:block" />
          <SkeletonLoader variant="rect" width="15%" height="24px" class="opacity-60 hidden md:block" />
        </div>
      </div>

      <!-- Users Table -->
      <div v-else class="rounded-[2.5rem] border border-gray-200/60 dark:border-white/10 bg-white/60 dark:bg-white/[0.03] backdrop-blur-3xl shadow-[0_8px_30px_rgb(0,0,0,0.04)] dark:shadow-[0_20px_50px_rgba(0,0,0,0.3)] overflow-hidden">
        <div class="overflow-x-auto">
          <table class="w-full text-left text-sm whitespace-nowrap hidden md:table">
            <thead class="bg-white/40 dark:bg-white/5 backdrop-blur-md text-[#003087] dark:text-blue-300 font-black uppercase tracking-widest text-[10px] border-b border-gray-200/50 dark:border-white/10">
              <tr>
                <th class="px-6 py-4">User</th>
                <th class="px-6 py-4">Student ID</th>
                <th class="px-6 py-4">Role</th>
                <th class="px-6 py-4">Created At</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-gray-100 dark:divide-gray-800/50">
              <tr v-if="users.length === 0">
                <td colspan="4" class="px-6 py-8 text-center text-gray-500 dark:text-gray-400">
                  <span class="material-symbols-outlined text-4xl mb-2">person_off</span>
                  <p>No accounts found matching your criteria</p>
                </td>
              </tr>
              <tr
                v-else
                v-for="user in users"
                :key="user.id"
                class="table-row-hover hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors"
              >
                <td class="px-6 py-4">
                  <div class="flex items-center gap-3">
                    <img
                      v-if="user.profilePhoto"
                      :src="user.profilePhoto" 
                      :alt="user.fullName"
                      class="h-10 w-10 rounded-full object-cover border border-gray-200 dark:border-gray-600 shadow-sm shrink-0"
                    />
                    <img
                      v-else
                      :src="`https://ui-avatars.com/api/?name=${user.fullName}&background=random`"
                      :alt="user.fullName"
                      class="h-10 w-10 rounded-full object-cover border border-gray-200 dark:border-gray-600 shadow-sm shrink-0"
                    />
                    <div>
                      <p class="font-medium text-gray-900 dark:text-white">{{ user.fullName }}</p>
                      <p class="text-xs text-gray-500 dark:text-gray-400">{{ user.email }}</p>
                    </div>
                  </div>
                </td>
                <td class="px-6 py-4">
                  <span class="text-gray-700 dark:text-gray-300">{{ user.studentId || 'N/A' }}</span>
                </td>
                <td class="px-6 py-4">
                   <select
                    v-model="user.role"
                    @change="updateUserRole(user.id, user.role)"
                    class="px-3 py-1 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-600 rounded-lg text-xs font-bold w-fit appearance-none cursor-pointer focus:ring-0"
                    :class="[
                      user.role === 'admin' ? 'text-orange-600 dark:text-orange-400' : 
                      user.role === 'staff' ? 'text-blue-600 dark:text-blue-400' : 'text-gray-600 dark:text-gray-400'
                    ]"
                  >
                    <option value="student">Student</option>
                    <option value="staff">Staff</option>
                    <option value="admin">Admin</option>
                  </select>
                </td>
                <td class="px-6 py-4">
                  <span class="text-gray-600 dark:text-gray-300 text-xs">{{ formatDate(user.createdAt) }}</span>
                </td>
              </tr>
            </tbody>
          </table>

          <!-- Mobile Card List -->
          <div class="block md:hidden divide-y divide-gray-100 dark:divide-gray-800/50">
            <div v-if="users.length === 0" class="px-6 py-8 text-center text-gray-500 dark:text-gray-400">
              <span class="material-symbols-outlined text-4xl mb-2">person_off</span>
              <p>No accounts found matching your criteria</p>
            </div>
            <div v-else v-for="user in users" :key="user.id" class="p-4 space-y-3 hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors">
              <div class="flex items-center gap-3">
                <img
                  v-if="user.profilePhoto"
                  :src="user.profilePhoto" 
                  :alt="user.fullName"
                  class="h-10 w-10 rounded-full object-cover border border-gray-200 dark:border-gray-600 shadow-sm shrink-0"
                />
                <img
                  v-else
                  :src="`https://ui-avatars.com/api/?name=${user.fullName}&background=random`"
                  :alt="user.fullName"
                  class="h-10 w-10 rounded-full object-cover border border-gray-200 dark:border-gray-600 shadow-sm shrink-0"
                />
                <div class="min-w-0 flex-1">
                  <p class="font-medium text-gray-900 dark:text-white truncate">{{ user.fullName }}</p>
                  <p class="text-xs text-gray-500 dark:text-gray-400 truncate">{{ user.email }}</p>
                </div>
              </div>
              
              <div class="grid grid-cols-2 gap-2 text-xs pt-2 border-t border-gray-100 dark:border-gray-800/50">
                <div>
                  <p class="text-gray-400 font-bold uppercase tracking-wider text-[9px]">Student ID</p>
                  <p class="text-gray-700 dark:text-gray-300 mt-0.5">{{ user.studentId || 'N/A' }}</p>
                </div>
                <div>
                  <p class="text-gray-400 font-bold uppercase tracking-wider text-[9px]">Role</p>
                  <div class="relative mt-1 w-fit">
                    <select
                      v-model="user.role"
                      @change="updateUserRole(user.id, user.role)"
                      class="px-3 py-1 pr-6 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-600 rounded-lg text-xs font-bold appearance-none cursor-pointer focus:ring-0 animate-none"
                      :class="[
                        user.role === 'admin' ? 'text-orange-600 dark:text-orange-400' : 
                        user.role === 'staff' ? 'text-blue-600 dark:text-blue-400' : 'text-gray-600 dark:text-gray-400'
                      ]"
                    >
                      <option value="student">Student</option>
                      <option value="staff">Staff</option>
                      <option value="admin">Admin</option>
                    </select>
                    <!-- Custom Arrow for appearance-none -->
                    <span class="material-symbols-outlined text-[14px] absolute right-1 top-1/2 -translate-y-1/2 pointer-events-none text-gray-400 leading-none">expand_more</span>
                  </div>
                </div>
              </div>

              <div class="pt-2 flex justify-between items-center text-[10px] text-gray-400">
                <span>Created At</span>
                <span>{{ formatDate(user.createdAt) }}</span>
              </div>
            </div>
          </div>
        </div>
        
        <!-- Pagination -->
        <div v-if="pagination.totalItems > 0" class="px-6 py-4 border-t border-gray-200 dark:border-gray-700 flex items-center justify-between">
          <p class="text-sm text-gray-600 dark:text-gray-400">
            Showing <span class="font-medium text-gray-900 dark:text-white">{{ users.length }}</span> of
            <span class="font-medium text-gray-900 dark:text-white">{{ pagination.totalItems }}</span> accounts
          </p>
          <div class="flex items-center gap-2">
            <button
              @click="loadPage(pagination.current - 1)"
              :disabled="pagination.current === 1"
              class="w-9 h-9 flex items-center justify-center rounded-full border border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-300 hover:scale-110 active:scale-95 shadow-sm hover:shadow text-gray-600 dark:text-gray-300"
            >
              <span class="material-symbols-outlined text-sm">chevron_left</span>
            </button>
            <button
              @click="loadPage(pagination.current + 1)"
              :disabled="pagination.current >= pagination.total"
              class="w-9 h-9 flex items-center justify-center rounded-full border border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-300 hover:scale-110 active:scale-95 shadow-sm hover:shadow text-gray-600 dark:text-gray-300"
            >
              <span class="material-symbols-outlined text-sm">chevron_right</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  </ResponsiveLayout>

  <!-- Add Staff Modal -->
  <AddStaffModal
    v-model="addStaffForm"
    :show="showAddStaffModal"
    :loading="isAddingStaff"
    @close="closeAddStaffModal"
    @submit="handleAddStaff"
  />
</template>

<script setup>
import { useAdminNavigation } from '@/composables/admin/useAdminNavigation';

const { navigation, bottomNavigation } = useAdminNavigation();
import { useAdminUsers } from '@/composables/admin/useAdminUsers';
import { formatDate } from '@/utils/helpers';
import Loading from '@/components/common/Loading.vue';
import SkeletonLoader from '@/components/common/SkeletonLoader.vue';
import ResponsiveLayout from '@/components/common/ResponsiveLayout.vue';
import AddStaffModal from '@/components/admin/AddStaffModal.vue';

const {
  users,
  loading,
  searchQuery,
  filterRole,
  showAddStaffModal,
  isAddingStaff,
  addStaffForm,
  pagination,
  closeAddStaffModal,
  updateUserRole,
  handleAddStaff,
  loadPage
} = useAdminUsers();
</script>
