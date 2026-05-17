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

      <!-- Scan Mode Selector -->
      <div class="bg-white/10 backdrop-blur-xl rounded-2xl border border-white/20 p-1.5 flex gap-1 shadow-lg">
        <button 
          v-for="mode in ['auto', 'entry', 'logistics', 'return']" 
          :key="mode"
          @click="scanMode = mode"
          :class="[
            'flex-1 py-2 px-1 rounded-xl text-xs font-bold transition-all flex flex-col items-center gap-1',
            scanMode === mode 
              ? 'bg-white text-gray-900 shadow-md scale-105' 
              : 'text-white/70 hover:text-white hover:bg-white/5'
          ]"
        >
          <span class="material-symbols-outlined text-lg leading-none">
            {{ 
              mode === 'auto' ? 'hdr_auto' : 
              mode === 'entry' ? 'door_open' : 
              mode === 'logistics' ? 'inventory_2' : 
              'assignment_return' 
            }}
          </span>
          <span class="text-[9px] leading-none uppercase tracking-tighter">
            {{ 
              mode === 'auto' ? 'Auto' : 
              mode === 'entry' ? 'Entry' : 
              mode === 'logistics' ? 'Logistics' : 
              'Return' 
            }}
          </span>
        </button>
      </div>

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
