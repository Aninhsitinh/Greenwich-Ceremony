<template>
  <div id="app">
    <RouterView v-slot="{ Component }">
      <transition name="fade-slide" mode="out-in">
        <component :is="Component" />
      </transition>
    </RouterView>
  </div>
</template>

<script setup>
import { onMounted, onUnmounted } from 'vue';
import { useAuthStore } from '@/stores/auth';
import { RouterView } from 'vue-router';

const authStore = useAuthStore();

let darkModeInterval;
let mediaQueryList;

const applyDarkMode = () => {
  const currentHour = new Date().getHours();
  // Scheduled dark mode: after 20:00 (>= 20) or before 07:00 (< 7)
  const isNightTime = currentHour >= 20 || currentHour < 7;
  
  if (isNightTime) {
    document.documentElement.classList.add('dark');
  } else {
    // If not nighttime, fallback to system preference
    if (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }
};

const handleSystemThemeChange = () => {
  applyDarkMode();
};

// Check authentication status on app load
onMounted(async () => {
  // Initialize dark mode
  applyDarkMode();
  
  // Set up listeners
  if (window.matchMedia) {
    mediaQueryList = window.matchMedia('(prefers-color-scheme: dark)');
    mediaQueryList.addEventListener('change', handleSystemThemeChange);
  }
  
  // Check time every 5 minutes to auto-switch if boundary crossed
  darkModeInterval = setInterval(applyDarkMode, 5 * 60 * 1000);

  if (authStore.isAuthenticated) {
    try {
      await authStore.fetchCurrentUser();
    } catch (error) {
      console.error('Failed to fetch user:', error);
    }
  }
});

onUnmounted(() => {
  if (darkModeInterval) clearInterval(darkModeInterval);
  if (mediaQueryList) mediaQueryList.removeEventListener('change', handleSystemThemeChange);
});
</script>

<style scoped>
#app {
  min-height: 100vh;
}

/* Page transition */
.fade-slide-enter-active,
.fade-slide-leave-active {
  transition: all 0.25s cubic-bezier(0.4, 0, 0.2, 1);
}
.fade-slide-enter-from {
  opacity: 0;
  transform: translateY(12px);
}
.fade-slide-leave-to {
  opacity: 0;
  transform: translateY(-8px);
}
</style>

