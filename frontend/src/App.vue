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
import { onMounted, onUnmounted, watch } from 'vue';
import { useAuthStore } from '@/stores/auth';
import { RouterView } from 'vue-router';
import { useToast } from 'vue-toastification';
import socketService from '@/services/socketService';

const authStore = useAuthStore();
const toast = useToast();

let darkModeInterval;
let mediaQueryList;

const setupSocketListeners = () => {
  if (!authStore.isAuthenticated || !authStore.user) return;

  socketService.connect(authStore.token, authStore.user.id);

  // Payment notifications
  socketService.on('payment:updated', (payment) => {
    if (payment.status === 'completed') {
      toast.success(`Thanh toán ${new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(payment.amount)} đã được duyệt!`);
    } else if (payment.status === 'failed') {
      toast.error('Giao dịch thanh toán của bạn không thành công.');
    }
  });

  // Registration/Gown notifications
  socketService.on('student:status_updated', ({ status }) => {
    const statusMsg = status === 'confirmed' ? 'đã được xác nhận' : 'đã chuyển sang trạng thái chờ';
    toast.info(`Trạng thái đăng ký của bạn ${statusMsg}.`);
  });

  socketService.on('student:logistics_updated', (data) => {
    if (data.invitationCollected || data.wristbandCollected) {
      toast.success('Xác nhận: Bạn đã nhận đủ vật phẩm (Lễ phục/Vòng tay).');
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
    toast.success('Vé của bạn đã được quét thành công. Chào mừng bạn đến buổi lễ!');
  });
};

const applyDarkMode = () => {
  const currentHour = new Date().getHours();
  const isNightTime = currentHour >= 20 || currentHour < 7;
  
  if (isNightTime) {
    document.documentElement.classList.add('dark');
  } else {
    document.documentElement.classList.remove('dark');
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

