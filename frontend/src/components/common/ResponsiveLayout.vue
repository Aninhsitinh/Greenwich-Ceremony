<template>
  <div class="flex h-screen overflow-hidden bg-[#f4f7fb] dark:bg-[#030712] xl:p-4 xl:gap-4 transition-colors duration-500 relative">
    <!-- Role-based glowing background mesh for dark mode -->
    <div class="absolute inset-0 overflow-hidden pointer-events-none z-0 hidden dark:block">
       <div class="absolute -top-[20%] -left-[10%] w-[50%] h-[50%] rounded-full blur-[120px] opacity-20 mix-blend-screen transition-colors duration-1000" :class="roleAccentColor"></div>
       <div class="absolute top-[60%] -right-[10%] w-[40%] h-[60%] rounded-full blur-[120px] opacity-10 mix-blend-screen bg-blue-800"></div>
    </div>

    <!-- Desktop Sidebar -->
    <aside class="hidden xl:flex xl:flex-col xl:w-80 bg-white/70 dark:bg-white/5 backdrop-blur-3xl border border-white/20 dark:border-white/10 xl:rounded-[2rem] relative z-10 transition-colors shadow-[0_8px_30px_rgb(0,0,0,0.04)] dark:shadow-2xl overflow-hidden">
      <!-- Logo -->
      <div class="flex items-center gap-3 px-6 py-5 border-b border-gray-100 dark:border-gray-800">
            <img 
              src="@/assets/images/Logo Greenwich Light.webp" 
              alt="University of Greenwich" 
              class="h-9 w-auto object-contain dark:hidden"
            />
            <img 
              src="@/assets/images/logo Greenwich Dark.webp" 
              alt="University of Greenwich" 
              class="h-9 w-auto object-contain hidden dark:block"
            />
        <div>
          <h2 class="font-bold text-gray-900 dark:text-white text-sm font-greenwich tracking-wide">Greenwich</h2>
          <div class="flex items-center gap-1.5 mt-0.5">
            <p class="text-[11px] text-[#003087] dark:text-blue-400 font-semibold tracking-wider uppercase">{{ roleLabel }}</p>
            <span v-if="['admin', 'staff'].includes(userRole)" class="px-1.5 py-[1px] rounded text-[9px] font-bold bg-blue-100 text-blue-700 dark:bg-blue-900/40 dark:text-blue-400 border border-blue-200 dark:border-blue-800 uppercase tracking-widest">{{ userCampus }}</span>
          </div>
        </div>
      </div>

      <!-- Navigation -->
      <nav class="flex-1 px-3 py-4 overflow-y-auto custom-scrollbar">
        <div class="space-y-0.5">
          <router-link
            v-for="item in processedNavigation"
            :key="item.path"
            :to="item.path"
            v-slot="{ isExactActive }"
            custom
          >
            <button
              @click="$router.push(item.path)"
              :class="[
                'w-full flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm font-semibold transition-all group relative overflow-hidden',
                isExactActive
                  ? 'text-white shadow-navy ' + roleGradientClass
                  : 'text-gray-600 dark:text-gray-400 hover:bg-gray-100 hover:text-gray-900 dark:hover:bg-white/5 dark:hover:text-white'
              ]"
            >
              <!-- Active indicator bar -->
              <span v-if="isExactActive" class="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-5 bg-white/50 rounded-r-full"></span>
              <span class="material-symbols-outlined text-[20px]">{{ item.icon }}</span>
              <span>{{ item.label }}</span>
            </button>
          </router-link>
        </div>
      </nav>

      <!-- User Profile -->
      <div class="px-3 pb-4 pt-2 border-t border-gray-100 dark:border-gray-800">
        <router-link 
          to="/student/profile"
          class="flex items-center gap-3 p-3 rounded-xl hover:bg-gray-100 dark:hover:bg-white/5 cursor-pointer transition-all group"
        >
          <div class="w-9 h-9 rounded-full overflow-hidden bg-gray-200 dark:bg-gray-700 flex items-center justify-center flex-shrink-0 ring-2 ring-[#003087]/20 dark:ring-blue-500/20">
            <div 
              v-if="userPhoto"
              class="w-full h-full bg-cover bg-center"
              :style="`background-image: url('${userPhoto}')`"
            ></div>
            <span v-else class="text-gray-600 dark:text-gray-300 font-bold text-sm">{{ userInitial }}</span>
          </div>
          <div class="flex-1 min-w-0">
            <p class="font-semibold text-sm text-gray-900 dark:text-white truncate">{{ userName }}</p>
            <p class="text-xs text-gray-500 dark:text-gray-400 truncate">{{ userEmail }}</p>
          </div>
          <button @click.prevent="handleLogout" class="text-gray-400 hover:text-[#C8102E] dark:hover:text-red-400 transition-colors">
            <span class="material-symbols-outlined text-xl">logout</span>
          </button>
        </router-link>
      </div>
    </aside>

    <!-- Main Content Area -->
    <div class="flex-1 flex flex-col overflow-hidden relative xl:bg-white/40 xl:dark:bg-white/[0.02] xl:backdrop-blur-xl xl:border xl:border-white/20 xl:dark:border-white/5 xl:rounded-[2rem] xl:shadow-[0_8px_30px_rgb(0,0,0,0.04)] dark:shadow-2xl">
      <!-- Desktop Header -->
      <header :class="['hidden xl:flex justify-end w-full z-40 px-8 py-4 items-center gap-4 border-b border-gray-200/30 dark:border-white/5', desktopHeaderClass]">
        <ThemeSwitcher />
        <LanguageSwitcher />
        <NotificationBell v-if="showNotifications" />
      </header>

      <!-- Mobile Header -->
      <header class="xl:hidden sticky top-0 z-40 flex items-center bg-white/80 dark:bg-gray-900/60 backdrop-blur-2xl border-b border-gray-200/40 dark:border-white/5 px-3 py-2.5 transition-colors shadow-sm">
        <button @click="openBottomSheet" class="mr-3 p-1.5 rounded-xl hover:bg-gray-100 dark:hover:bg-white/10 transition-colors">
          <span class="material-symbols-outlined text-gray-600 dark:text-gray-300">menu</span>
        </button>
        <div class="flex items-center gap-2.5 flex-1 min-w-0">
            <img 
              src="@/assets/images/Logo Greenwich Light.webp" 
              alt="Greenwich" 
              class="h-7 w-auto object-contain flex-shrink-0 dark:hidden"
            />
            <img 
              src="@/assets/images/logo Greenwich Dark.webp" 
              alt="Greenwich" 
              class="h-7 w-auto object-contain flex-shrink-0 hidden dark:block"
            />
          <h2 class="font-bold text-gray-900 dark:text-white text-sm truncate">{{ pageTitle }}</h2>
        </div>
        
        <!-- Header Actions -->
        <div class="flex items-center gap-2 flex-shrink-0">
          <ThemeSwitcher />
          <LanguageSwitcher />
          <NotificationBell v-if="showNotifications" />
        </div>
      </header>

      <!-- Page Content -->
      <main class="flex-1 overflow-y-auto scrollbar-mobile-hide xl:custom-scrollbar main-content-wrapper">
        <slot></slot>
      </main>

      <!-- Mobile Bottom Navigation Bar -->
      <nav class="xl:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/80 dark:bg-gray-900/60 backdrop-blur-2xl border-t border-gray-200/40 dark:border-white/5 transition-all duration-300" style="padding-bottom: env(safe-area-inset-bottom)">
        <div class="flex items-center justify-around px-2 py-1.5">
          <router-link
            v-for="item in processedBottomNavigation"
            :key="item.path"
            :to="item.path"
            v-slot="{ isExactActive }"
            custom
          >
            <button
              @click="$router.push(item.path)"
              :class="[
                'flex flex-col items-center justify-center gap-0.5 px-2 py-2 rounded-xl flex-1 transition-all duration-200 min-w-0 relative active:scale-95',
                isExactActive ? 'text-white' : 'text-gray-400 dark:text-gray-500 hover:text-gray-700 dark:hover:text-gray-300'
              ]"
            >
              <!-- Active pill background -->
              <span 
                v-if="isExactActive"
                class="absolute inset-x-1.5 inset-y-1 rounded-xl shadow-sm transition-all duration-300 scale-95"
                :class="roleGradientClass"
              ></span>
              <span class="material-symbols-outlined text-[22px] leading-none relative z-10" :class="isExactActive ? 'font-variation-filled' : ''">{{ item.icon }}</span>
              <span class="text-[9px] font-bold leading-none truncate w-full text-center relative z-10">{{ item.label }}</span>
            </button>
          </router-link>
        </div>
      </nav>
    </div>

    <!-- ============ MOBILE BOTTOM SHEET ============ -->
    <!-- Backdrop -->
    <transition name="sheet-backdrop">
      <div
        v-if="bottomSheetOpen"
        class="xl:hidden fixed inset-0 z-50 bg-black/50 backdrop-blur-sm"
        @click="closeBottomSheet"
      ></div>
    </transition>

    <!-- Bottom Sheet Panel -->
    <transition name="sheet-slide">
      <div
        v-if="bottomSheetOpen"
        class="xl:hidden fixed bottom-0 left-0 right-0 z-50 bg-white/95 dark:bg-gray-900/90 backdrop-blur-2xl rounded-t-[2rem] border-t border-gray-200/50 dark:border-white/10 shadow-2xl overflow-hidden"
        style="max-height: 90vh; padding-bottom: env(safe-area-inset-bottom)"
        @touchstart="onTouchStart"
        @touchmove="onTouchMove"
        @touchend="onTouchEnd"
      >
        <!-- Drag Handle -->
        <div class="flex justify-center pt-3 pb-2">
          <div class="w-10 h-1 bg-gray-300 dark:bg-gray-600 rounded-full"></div>
        </div>

        <!-- Sheet Header -->
        <div class="flex items-center gap-3 px-5 pb-4 border-b border-gray-100 dark:border-gray-800">
          <div class="w-11 h-11 rounded-full overflow-hidden ring-2 ring-[#003087]/20 flex-shrink-0">
            <div 
              v-if="userPhoto"
              class="w-full h-full bg-cover bg-center"
              :style="`background-image: url('${userPhoto}')`"
            ></div>
            <div v-else class="w-full h-full flex items-center justify-center text-white font-bold" :class="roleGradientClass">
              {{ userInitial }}
            </div>
          </div>
          <div class="flex-1 min-w-0">
            <p class="font-bold text-gray-900 dark:text-white text-base truncate">{{ userName }}</p>
            <div class="flex items-center gap-1.5 mt-0.5">
              <p class="text-xs text-[#003087] dark:text-blue-400 font-semibold uppercase tracking-wider">{{ roleLabel }}</p>
              <span v-if="['admin', 'staff'].includes(userRole)" class="px-1.5 py-[1px] rounded text-[9px] font-bold bg-blue-100 text-blue-700 dark:bg-blue-900/40 dark:text-blue-400 border border-blue-200 dark:border-blue-800 uppercase tracking-widest">{{ userCampus }}</span>
            </div>
          </div>
          <button @click="closeBottomSheet" class="p-2 rounded-xl text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800 hover:text-gray-700 dark:hover:text-white transition-colors">
            <span class="material-symbols-outlined">close</span>
          </button>
        </div>

        <!-- Navigation Links -->
        <nav class="px-3 py-3 overflow-y-auto" style="max-height: calc(90vh - 160px)">
          <div class="space-y-0.5">
            <router-link
              v-for="item in processedNavigation"
              :key="item.path"
              :to="item.path"
              v-slot="{ isExactActive }"
              custom
            >
              <button
                @click="navigateAndCloseSheet(item.path)"
                :class="[
                  'w-full flex items-center gap-4 px-4 py-3 rounded-2xl text-sm font-semibold transition-all',
                  isExactActive
                    ? 'text-white shadow-navy ' + roleGradientClass
                    : 'text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800'
                ]"
              >
                <span class="material-symbols-outlined text-[22px]" :class="isExactActive ? 'font-variation-filled' : ''">{{ item.icon }}</span>
                <span>{{ item.label }}</span>
                <span v-if="isExactActive" class="material-symbols-outlined ml-auto text-white/70 text-lg">chevron_right</span>
              </button>
            </router-link>
          </div>

          <!-- Logout -->
          <div class="mt-3 pt-3 border-t border-gray-100 dark:border-gray-800">
            <button
              @click="handleLogout"
              class="w-full flex items-center gap-4 px-4 py-3 rounded-2xl text-sm font-semibold text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20 transition-all"
            >
              <span class="material-symbols-outlined text-[22px]">logout</span>
              <span>Sign Out</span>
            </button>
          </div>
        </nav>
      </div>
    </transition>

    <!-- Internal Chat Widget (hidden on dedicated full-page /mc/chat to avoid duplicate listeners & alerts) -->
    <InternalChatWidget v-if="['admin', 'staff', 'mc'].includes(userRole) && $route.path !== '/mc/chat'" />

    <!-- Student AI Chatbot -->
    <FloatingChat v-if="userRole === 'student'" />
    
    <!-- WebRTC Audio/Video Calling -->
    <CallOverlay />
  </div>
</template>

<script setup>
import { ref, computed } from 'vue';
import { useRouter } from 'vue-router';
import { useI18n } from 'vue-i18n';
import { useAuthStore } from '@/stores/auth';
import NotificationBell from './NotificationBell.vue';
import InternalChatWidget from './InternalChatWidget.vue';
import FloatingChat from './FloatingChat.vue';

import LanguageSwitcher from './LanguageSwitcher.vue';
import ThemeSwitcher from './ThemeSwitcher.vue';
import CallOverlay from './CallOverlay.vue';

const { t } = useI18n();

const props = defineProps({
  navigation: {
    type: Array,
    default: () => []
  },
  bottomNavigation: {
    type: Array,
    default: () => []
  },
  pageTitle: {
    type: String,
    default: 'Dashboard'
  },
  showNotifications: {
    type: Boolean,
    default: false
  },
  desktopHeaderClass: {
    type: String,
    default: 'top-0'
  }
});

const router = useRouter();
const authStore = useAuthStore();
const bottomSheetOpen = ref(false);

const user = computed(() => authStore.user);
const userRole = computed(() => authStore.userRole);
const userCampus = computed(() => authStore.user?.campus || '');

const roleLabel = computed(() => {
  if (userRole.value === 'admin') return 'Admin Portal';
  if (userRole.value === 'staff') return 'Staff Portal';
  if (userRole.value === 'mc') return 'MC Console';
  return 'Student Portal';
});

const roleAccentColor = computed(() => {
  if (userRole.value === 'admin') return 'bg-blue-700';
  if (userRole.value === 'staff') return 'bg-[#003087]';
  return 'bg-blue-600';
});

const roleGradientClass = computed(() => {
  if (userRole.value === 'admin') return 'bg-gradient-to-r from-[#003087] to-[#0052CC]';
  if (userRole.value === 'staff') return 'bg-gradient-to-r from-[#002266] to-[#0052CC]';
  if (userRole.value === 'mc') return 'bg-gradient-to-r from-purple-600 to-indigo-600';
  return 'bg-gradient-to-r from-[#003087] to-[#0052CC]';
});

const userName = computed(() => user.value?.fullName || 'User');
const userEmail = computed(() => user.value?.email || '');
const userInitial = computed(() => userName.value?.charAt(0).toUpperCase() || 'U');
const userPhoto = computed(() => user.value?.profilePhoto || null);

// Dynamically compute navigation and bottom navigation to inject community
const processedNavigation = computed(() => {
  const items = [...props.navigation];
  const hasCommunity = items.some(item => item.path.includes('/community'));
  
  if (!hasCommunity) {
    if (userRole.value === 'student') {
      const chatIndex = items.findIndex(item => item.path.includes('/chat'));
      const communityItem = { path: '/student/community', icon: 'forum', label: t('student.nav_community', 'Community') };
      if (chatIndex !== -1) {
        items.splice(chatIndex, 0, communityItem);
      } else {
        items.push(communityItem);
      }
    } else if (userRole.value === 'staff') {
      const chatIndex = items.findIndex(item => item.path.includes('/chat'));
      const communityItem = { path: '/staff/community', icon: 'forum', label: t('staff.nav_community', 'Community') };
      if (chatIndex !== -1) {
        items.splice(chatIndex, 0, communityItem);
      } else {
        items.push(communityItem);
      }
    }
  }
  return items;
});

const processedBottomNavigation = computed(() => {
  const items = [...props.bottomNavigation];
  const hasCommunity = items.some(item => item.path.includes('/community'));
  
  if (!hasCommunity) {
    if (userRole.value === 'student') {
      const communityItem = { path: '/student/community', icon: 'forum', label: t('student.nav_community', 'Community') };
      items.splice(2, 0, communityItem);
    } else if (userRole.value === 'staff') {
      const communityItem = { path: '/staff/community', icon: 'forum', label: t('staff.nav_community', 'Community') };
      items.splice(2, 0, communityItem);
    }
  }
  return items;
});

// Bottom Sheet Controls
const openBottomSheet = () => {
  bottomSheetOpen.value = true;
  document.body.style.overflow = 'hidden';
};

const closeBottomSheet = () => {
  bottomSheetOpen.value = false;
  document.body.style.overflow = '';
};

const navigateAndCloseSheet = (path) => {
  router.push(path);
  closeBottomSheet();
};

// Swipe to dismiss
let touchStartY = 0;
const onTouchStart = (e) => { touchStartY = e.touches[0].clientY; };
const onTouchMove = (e) => {
  const dy = e.touches[0].clientY - touchStartY;
  if (dy > 0) {
    e.currentTarget.style.transform = `translateY(${dy}px)`;
    e.currentTarget.style.transition = 'none';
  }
};
const onTouchEnd = (e) => {
  const dy = e.changedTouches[0].clientY - touchStartY;
  e.currentTarget.style.transform = '';
  e.currentTarget.style.transition = '';
  if (dy > 100) closeBottomSheet();
};

const handleLogout = async () => {
  closeBottomSheet();
  await authStore.logout();
  router.push('/login');
};

// Keep legacy toggleMobileMenu for backward compat
const toggleMobileMenu = openBottomSheet;
const navigateAndClose = navigateAndCloseSheet;
</script>

<style scoped>
.font-variation-filled {
  font-variation-settings: 'FILL' 1;
}

/* Custom Scrollbar */
.custom-scrollbar::-webkit-scrollbar {
  width: 4px;
}
.custom-scrollbar::-webkit-scrollbar-track {
  background: transparent;
}
.custom-scrollbar::-webkit-scrollbar-thumb {
  background: #d1d5db;
  border-radius: 999px;
}
.custom-scrollbar::-webkit-scrollbar-thumb:hover {
  background: #9ca3af;
}

/* Mobile: hide scrollbar but keep scroll functional */
.scrollbar-mobile-hide {
  -ms-overflow-style: none;   /* IE / Edge */
  scrollbar-width: none;      /* Firefox */
}
.scrollbar-mobile-hide::-webkit-scrollbar {
  display: none;              /* Chrome / Safari */
}

/* Main Content Wrapper padding bottom */
/* On mobile, leave room for the fixed bottom nav (≈64px) + safe area */
.main-content-wrapper {
  padding-bottom: calc(4.5rem + env(safe-area-inset-bottom));
}
@media (min-width: 1280px) {
  .main-content-wrapper {
    padding-bottom: 2rem;
  }
}

/* Bottom Sheet Transitions */
.sheet-backdrop-enter-active,
.sheet-backdrop-leave-active {
  transition: opacity 0.3s ease;
}
.sheet-backdrop-enter-from,
.sheet-backdrop-leave-to {
  opacity: 0;
}

.sheet-slide-enter-active {
  transition: transform 0.38s cubic-bezier(0.32, 0.72, 0, 1);
}
.sheet-slide-leave-active {
  transition: transform 0.3s cubic-bezier(0.32, 0.72, 0, 1);
}
.sheet-slide-enter-from,
.sheet-slide-leave-to {
  transform: translateY(100%);
}
</style>
