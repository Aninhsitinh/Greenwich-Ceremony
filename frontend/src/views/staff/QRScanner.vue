<template>
  <div class="min-h-screen pb-24 transition-all duration-1000 qr-root" :style="{ background: bgGradient }">
    <!-- Header -->
    <ScannerHeader
      :dotColor="dotColor"
      :paletteNames="paletteNames"
      :bgIndex="bgIndex"
    />

    <!-- Main View container -->
    <div class="px-4 max-w-xl mx-auto space-y-4 pb-6">
      <!-- Stats & Detect Indicator -->
      <ScannerStats :stats="stats" />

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
        @switch-mode="switchMode"
        @start-camera="startCamera"
        @stop-camera="stopCamera"
        @submit="handleManualSubmit"
      />

      <!-- Last Action Info -->
      <ScannerLastAction :lastActionData="lastActionData" :scanMode="scanMode" />
    </div>
  </div>
</template>

<script setup>
import { onMounted, onUnmounted } from 'vue';
import { useStaffQRScanner } from '@/composables/staff/useStaffQRScanner';
import ScannerHeader from '@/components/qr-scanner/ScannerHeader.vue';
import ScannerStats from '@/components/qr-scanner/ScannerStats.vue';
import ScannerBanner from '@/components/qr-scanner/ScannerBanner.vue';
import ScannerViewport from '@/components/qr-scanner/ScannerViewport.vue';
import ScannerLastAction from '@/components/qr-scanner/ScannerLastAction.vue';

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
  initListeners
} = useStaffQRScanner();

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
