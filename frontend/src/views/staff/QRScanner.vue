<template>
  <ResponsiveLayout
    :navigation="navigation"
    :bottom-navigation="bottomNavigation"
    :page-title="modeTitle"
  >
    <div class="min-h-full pb-24 transition-all duration-1000 qr-root" :style="{ background: bgGradient }">
      <!-- Header -->
      <ScannerHeader
        :dotColor="dotColor"
        :paletteNames="paletteNames"
        :bgIndex="bgIndex"
        :syncStatus="syncStatus"
        :offlineScansCount="offlineScans.length"
        @sync-offline="syncOfflineScans"
      />

      <!-- Dedicated Workstation Scanner View -->
      <div class="px-4 max-w-xl mx-auto space-y-4 pb-6 animate-in fade-in duration-300">
        
        <!-- Top Mode Header Row -->
        <div class="flex items-center justify-between pt-2">
          <span class="text-white font-black text-lg tracking-tighter uppercase font-display">
            {{ $t('staff.qr_scanner_view.workstation_scanner') }}
          </span>
          <span class="px-3 py-1 bg-white/20 rounded-full text-[10px] font-black text-white uppercase tracking-widest border border-white/10">
            {{ modeTitle }}
          </span>
        </div>

        <!-- Stats & Horizontal Workstation Switcher -->
        <ScannerStats :stats="stats" :currentMode="fixedMode" />

        <!-- Scan Result Banner -->
        <ScannerBanner :scanResult="scanResult" />

        <!-- Scanner Viewport Card -->
        <ScannerViewport
          v-model:manualInput="manualInput"
          :activeMode="activeMode"
          :isScanningCamera="isScanningCamera"
          :cameraError="cameraError"
          :flashDetected="flashDetected"
          :scanning="scanning"
          :torchSupported="torchSupported"
          :isTorchOn="isTorchOn"
          :zoomSupported="zoomSupported"
          :zoomMin="zoomMin"
          :zoomMax="zoomMax"
          :zoomValue="zoomValue"
          @switch-mode="switchMode"
          @start-camera="startCamera"
          @stop-camera="stopCamera"
          @submit="handleManualSubmit"
          @toggle-torch="toggleTorch"
          @set-zoom="setZoom"
        />

        <!-- Last Action Info -->
        <ScannerLastAction :lastActionData="lastActionData" :scanMode="scanMode" />
      </div>
    </div>
  </ResponsiveLayout>
</template>

<script setup>
import { computed, onMounted, onUnmounted, watch } from 'vue';
import { useRoute } from 'vue-router';
import { useI18n } from 'vue-i18n';
import ResponsiveLayout from '@/components/common/ResponsiveLayout.vue';
import { useStaffQRScanner } from '@/composables/staff/useStaffQRScanner';
import ScannerHeader from '@/components/qr-scanner/ScannerHeader.vue';
import ScannerStats from '@/components/qr-scanner/ScannerStats.vue';
import ScannerBanner from '@/components/qr-scanner/ScannerBanner.vue';
import ScannerViewport from '@/components/qr-scanner/ScannerViewport.vue';
import ScannerLastAction from '@/components/qr-scanner/ScannerLastAction.vue';

const { t } = useI18n();
const route = useRoute();

// Compute the locked mode based on route path
const fixedMode = computed(() => {
  if (route.path.includes('logistics-scanner')) return 'logistics';
  if (route.path.includes('return-scanner')) return 'return';
  return 'entry'; // Default to entry gate
});

// Get the descriptive title for each mode
const modeTitle = computed(() => {
  if (fixedMode.value === 'logistics') return t('staff.gown_collection', 'Gown Collection');
  if (fixedMode.value === 'return') return t('staff.gown_return', 'Gown Return');
  return t('staff.entry_gate', 'Entry Gate');
});

const navigation = computed(() => [
  { path: '/staff', icon: 'dashboard', label: t('staff.nav_dashboard') },
  { path: '/staff/analytics', icon: 'analytics', label: t('staff.nav_analytics') },
  { path: '/staff/qr-scanner', icon: 'qr_code_scanner', label: t('staff.nav_qr') },
  { path: '/staff/gown-collection', icon: 'checkroom', label: t('staff.nav_gown') },
  { path: '/staff/logistics', icon: 'inventory_2', label: t('staff.nav_logistics') },
  { path: '/staff/finance', icon: 'payments', label: t('staff.nav_finance') },
  { path: '/staff/seat-management', icon: 'event_seat', label: t('staff.nav_seat') },
  { path: '/staff/student-list', icon: 'group', label: t('staff.nav_students') },
  { path: '/staff/monitor', icon: 'monitor_heart', label: t('staff.nav_monitor') },
  { path: '/staff/settings', icon: 'settings', label: t('staff.nav_settings') },
  { path: '/staff/chat', icon: 'support_agent', label: t('staff.nav_chat') }
]);

const bottomNavigation = computed(() => [
  { path: '/staff', icon: 'home', label: t('staff.nav_home') },
  { path: '/staff/qr-scanner', icon: 'qr_code_scanner', label: t('staff.nav_scan') },
  { path: '/staff/seat-management', icon: 'event_seat', label: t('staff.nav_seat', 'Seats') },
  { path: '/staff/gown-collection', icon: 'checkroom', label: t('staff.nav_gown') },
  { path: '/staff/student-list', icon: 'group', label: t('staff.nav_students') }
]);

// Enforce strict parameter when initializing
const {
  manualInput,
  scanning,
  scanResult,
  lastActionData,
  activeMode,
  isScanningCamera,
  cameraError,
  flashDetected,
  scanMode,
  stats,
  dotColor,
  paletteNames,
  bgGradient,
  bgIndex,
  startCamera,
  stopCamera,
  switchMode,
  handleManualSubmit,
  initListeners,
  
  // Torch/Zoom
  torchSupported,
  isTorchOn,
  toggleTorch,
  zoomSupported,
  zoomMin,
  zoomMax,
  zoomValue,
  setZoom,

  // Offline Mode
  offlineScans,
  syncStatus,
  syncOfflineScans
} = useStaffQRScanner(fixedMode.value);

watch(fixedMode, (newMode) => {
  scanMode.value = newMode;
}, { immediate: true });

let cleanup = null;

onMounted(() => {
  cleanup = initListeners();
});

onUnmounted(() => {
  if (cleanup) cleanup();
});
</script>

<style scoped>
/* Force hide html5-qrcode internal UI elements we don't need */
:deep(#qr-reader__scan_region) { border: none !important; }
:deep(#qr-reader__header_message) { display: none !important; }
:deep(#qr-reader__status_span) { display: none !important; }
:deep(#qr-reader__camera_permission_button) { display: none !important; }
:deep(#qr-reader__dashboard) { display: none !important; }
:deep(#qr-reader img) { display: none !important; }
:deep(#qr-reader video) { width: 100% !important; height: 100% !important; object-fit: cover; border-radius: 16px; }
</style>
