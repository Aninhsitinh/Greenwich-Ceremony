
<template>
  <div class="min-h-screen bg-[#f8fafc] dark:bg-[#070b14] flex">
    <!-- Sidebar -->
    <aside class="w-72 glass border-r-0 flex flex-col fixed h-full z-30 transition-transform duration-500 transform lg:translate-x-0 shadow-premium" :class="{ '-translate-x-full': !sidebarOpen }">
      <!-- Logo -->
      <div class="h-20 flex items-center px-8 mb-4">
        <router-link to="/admin" class="flex items-center gap-4 group">
          <div class="w-10 h-10 p-1.5 bg-white rounded-xl shadow-premium group-hover:scale-110 transition-transform duration-500">
            <img src="@/assets/images/university-of-greenwich.jpg" alt="Logo" class="w-full h-full object-contain" />
          </div>
          <div class="flex flex-col">
            <span class="font-black text-gray-900 dark:text-white tracking-tight leading-none uppercase text-lg italic">Admin</span>
            <span class="text-[10px] font-bold text-blue-600 dark:text-blue-400 uppercase tracking-widest mt-1">Portal v2.0</span>
          </div>
        </router-link>
      </div>

      <!-- Navigation -->
      <nav class="flex-1 overflow-y-auto py-2 px-4 space-y-2">
        <router-link
          v-for="item in navigation"
          :key="item.name"
          :to="item.href"
          class="flex items-center gap-4 px-4 py-3.5 rounded-2xl text-sm font-black transition-all duration-300 group relative overflow-hidden"
          :class="[
            $route.path === item.href
              ? 'bg-gradient-to-r from-blue-600 to-purple-600 text-white shadow-glow translate-x-1'
              : 'text-gray-500 dark:text-gray-400 hover:bg-gray-100/50 dark:hover:bg-white/5 hover:text-gray-900 dark:hover:text-white'
          ]"
        >
          <span class="material-symbols-outlined text-xl relative z-10">{{ item.icon }}</span>
          <span class="relative z-10 tracking-tight uppercase text-[11px]">{{ item.name }}</span>
          
          <!-- Hover Indicator -->
          <div v-if="$route.path !== item.href" class="absolute left-0 top-0 bottom-0 w-1 bg-blue-600 transform scale-y-0 group-hover:scale-y-100 transition-transform duration-300 origin-center"></div>
        </router-link>
      </nav>

      <!-- User Menu -->
      <div class="p-6 mt-auto">
        <div class="glass p-4 rounded-3xl border-white/50 dark:border-white/5 mb-4 shadow-sm">
          <div class="flex items-center gap-4 mb-4">
            <div class="w-12 h-12 rounded-2xl bg-gradient-to-br from-blue-100 to-purple-100 dark:from-blue-900/40 dark:to-purple-900/40 flex items-center justify-center text-blue-600 dark:text-blue-400 font-black text-lg shadow-inner">
              {{ userInitials }}
            </div>
            <div class="flex-1 min-w-0">
              <p class="text-sm font-black text-gray-900 dark:text-white truncate tracking-tight">{{ user?.fullName || 'Admin' }}</p>
              <p class="text-[10px] font-bold text-gray-400 truncate uppercase mt-0.5">Administrator</p>
            </div>
          </div>
          <button
            @click="handleLogout"
            class="w-full flex items-center justify-center gap-2 px-4 py-2.5 text-[10px] font-black uppercase tracking-widest text-red-500 bg-red-500/5 hover:bg-red-500/10 rounded-xl transition-all active:scale-95 border border-red-500/10"
          >
            <span class="material-symbols-outlined text-sm">power_settings_new</span>
            Terminate Session
          </button>
        </div>
      </div>
    </aside>

    <!-- Main Content -->
    <div class="flex-1 flex flex-col min-w-0 lg:ml-72 transition-all duration-500">
      <!-- Top Header (Modern) -->
      <header class="h-20 flex items-center justify-between px-8 sticky top-0 z-20 transition-all" :class="[ scrolled ? 'bg-white/80 dark:bg-black/80 backdrop-blur-xl border-b border-gray-100 dark:border-white/5 shadow-sm' : 'bg-transparent' ]">
        <div class="flex items-center gap-4">
          <button @click="sidebarOpen = !sidebarOpen" class="w-10 h-10 flex items-center justify-center rounded-xl bg-gray-100 dark:bg-white/5 text-gray-500 hover:text-gray-900 lg:hidden transition-colors">
            <span class="material-symbols-outlined">menu</span>
          </button>
          <div class="hidden lg:flex items-center gap-2">
            <span class="text-[10px] font-black uppercase tracking-[0.2em] text-gray-400">Section</span>
            <div class="h-1 w-1 rounded-full bg-blue-600"></div>
            <span class="text-[10px] font-black uppercase tracking-[0.2em] text-gray-900 dark:text-white">{{ activeSectionName }}</span>
          </div>
        </div>

        <div class="flex items-center gap-4 text-gray-400 dark:text-gray-500">
           <span class="text-[10px] font-black uppercase tracking-widest">{{ new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }) }}</span>
        </div>
      </header>

      <!-- Content -->
      <main class="flex-1 p-8">
        <router-view></router-view>
      </main>
    </div>

    <!-- Mobile Sidebar Backdrop -->
    <div
      v-if="sidebarOpen"
      @click="sidebarOpen = false"
      class="fixed inset-0 bg-black/60 backdrop-blur-sm z-20 lg:hidden"
    ></div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted } from 'vue';
import { useRouter, useRoute } from 'vue-router';
import { useAuthStore } from '@/stores/auth';

const router = useRouter();
const route = useRoute();
const authStore = useAuthStore();
const sidebarOpen = ref(false);
const scrolled = ref(false);

const user = computed(() => authStore.user);

const userInitials = computed(() => {
  if (!user.value?.fullName) return 'A';
  return user.value.fullName
    .split(' ')
    .map((n) => n[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);
});

const navigation = [
  { name: 'Dashboard', href: '/admin', icon: 'dashboard'},
  { name: 'Accounts', href: '/admin/users', icon: 'manage_accounts'},
  { name: 'Posts', href: '/admin/posts', icon: 'article' },
  { name: 'Settings', href: '/admin/settings', icon: 'settings' },
];

const activeSectionName = computed(() => {
  const current = navigation.find(n => n.href === route.path);
  return current ? current.name : 'Overview';
});

const handleScroll = () => {
  scrolled.value = window.scrollY > 10;
};

onMounted(() => {
  window.addEventListener('scroll', handleScroll);
});

onUnmounted(() => {
  window.removeEventListener('scroll', handleScroll);
});

const handleLogout = async () => {
  await authStore.logout();
  router.push('/login');
};
</script>
