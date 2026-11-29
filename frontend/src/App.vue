<template>
  <div id="app">
    <RouterView v-slot="{ Component }">
      <transition name="fade-slide" mode="out-in">
        <component :is="Component" />
      </transition>
    </RouterView>
    <ConfirmDialog />
  </div>
</template>

<script setup>
import { onMounted, onUnmounted, watch } from 'vue';
import { useAuthStore } from '@/stores/auth';
import { RouterView } from 'vue-router';
import { useToast } from 'vue-toastification';
import socketService from '@/services/socketService';
import ConfirmDialog from '@/components/common/ConfirmDialog.vue';

const authStore = useAuthStore();
const toast = useToast();

let darkModeInterval;
let mediaQueryList;
let socketListenersAttached = false;

const setupSocketListeners = () => {
  if (!authStore.isAuthenticated || !authStore.user || socketListenersAttached) return;
  socketListenersAttached = true;

  socketService.connect(authStore.token, authStore.user.id);

  // Payment notifications
  socketService.on('payment:updated', (payment) => {
    if (payment.status === 'completed') {
      toast.success(`Payment of ${new Intl.NumberFormat('en-US', { style: 'currency', currency: 'VND' }).format(payment.amount)} has been approved!`);
    } else if (payment.status === 'failed') {
      toast.error('Your payment transaction was unsuccessful.');
    }
  });

  // Registration/Gown notifications
  socketService.on('student:status_updated', ({ status }) => {
    const statusMsg = status === 'confirmed' ? 'has been confirmed' : 'is now pending';
    toast.info(`Your registration ${statusMsg}.`);
  });

  socketService.on('student:logistics_updated', (data) => {
    if (data.invitationCollected || data.wristbandCollected) {
      toast.success('Confirmed: You have collected all items (Gown/Wristband).');
    }
  });

  // General notifications
  socketService.on('new_notification', (notification) => {
    toast.info(notification.message, {
      title: notification.title
    });
  });

  // Ticket Scanned
  socketService.on('ticket:scanned', (data) => {
    toast.success('Your ticket has been scanned successfully. Welcome to the ceremony!');
  });
};

const applyDarkMode = () => {
  const savedTheme = localStorage.getItem('theme');
  if (savedTheme === 'dark') {
    document.documentElement.classList.add('dark');
  } else if (savedTheme === 'light') {
    document.documentElement.classList.remove('dark');
  } else {
    const currentHour = new Date().getHours();
    const isNightTime = currentHour >= 20 || currentHour < 7;
    
    if (isNightTime) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }
};

const handleSystemThemeChange = () => {
  applyDarkMode();
};

// Watch for auth changes to connect/disconnect socket
watch(() => authStore.isAuthenticated, (val) => {
  if (val) {
    setupSocketListeners();
  } else {
    socketListenersAttached = false;
    socketService.disconnect();
  }
});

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
      setupSocketListeners();
    } catch (error) {
      console.error('Failed to fetch user:', error);
    }
  }
});

onUnmounted(() => {
  if (darkModeInterval) clearInterval(darkModeInterval);
  if (mediaQueryList) mediaQueryList.removeEventListener('change', handleSystemThemeChange);
  socketService.disconnect();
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

