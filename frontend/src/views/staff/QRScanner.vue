<template>
  <div class="min-h-screen pb-24 transition-all duration-1000 qr-root" :style="{ background: bgGradient }">
    <!-- Header -->
    <ScannerHeader
      :dotColor="dotColor"
      :paletteNames="paletteNames"
      :bgIndex="bgIndex"
    />

    <!-- 1. Scanner Hub (Dashboard Selection) -->
    <div v-if="isHub" class="px-4 max-w-xl mx-auto space-y-6 pt-12 pb-16 animate-in fade-in zoom-in-95 duration-500">
      <div class="text-center space-y-2 mb-8">
        <h2 class="text-3xl font-black text-white uppercase tracking-tighter">Event Staff Cockpit</h2>
        <p class="text-white/60 text-xs font-bold uppercase tracking-widest">Select your assigned workstation desk</p>
      </div>

      <div class="space-y-4">
        <!-- Desk 1: Soát Vé Entry -->
        <div 
          @click="router.push('/staff/entry-scanner')"
          class="group relative overflow-hidden rounded-3xl bg-gradient-to-r from-violet-600 to-indigo-600 p-6 shadow-2xl transition-all duration-300 transform hover:-translate-y-1.5 cursor-pointer border border-white/20"
        >
          <div class="absolute inset-0 bg-white/5 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
          <div class="relative z-10 flex items-center justify-between">
            <div class="flex items-center gap-4">
              <div class="w-16 h-16 rounded-2xl bg-white/20 backdrop-blur-xl flex items-center justify-center border border-white/30 text-white group-hover:scale-110 transition-transform">
                <span class="material-symbols-outlined text-3xl">door_open</span>
              </div>
              <div class="text-left">
                <h3 class="text-lg font-black text-white uppercase tracking-tight">1. ENTRY SCANNER</h3>
                <p class="text-white/80 text-[11px] font-semibold leading-tight mt-1">Verify student tickets at the entrance gate</p>
              </div>
            </div>
            <span class="material-symbols-outlined text-white/50 group-hover:text-white group-hover:translate-x-1 transition-all">arrow_forward_ios</span>
          </div>
        </div>

        <!-- Desk 2: Phát Lễ Phục & Vòng Tay -->
        <div 
          @click="router.push('/staff/logistics-scanner')"
          class="group relative overflow-hidden rounded-3xl bg-gradient-to-r from-emerald-500 to-teal-600 p-6 shadow-2xl transition-all duration-300 transform hover:-translate-y-1.5 cursor-pointer border border-white/20"
        >
          <div class="absolute inset-0 bg-white/5 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
          <div class="relative z-10 flex items-center justify-between">
            <div class="flex items-center gap-4">
              <div class="w-16 h-16 rounded-2xl bg-white/20 backdrop-blur-xl flex items-center justify-center border border-white/30 text-white group-hover:scale-110 transition-transform">
                <span class="material-symbols-outlined text-3xl">inventory_2</span>
              </div>
              <div class="text-left">
                <h3 class="text-lg font-black text-white uppercase tracking-tight">2. LOGISTICS COLLECTION</h3>
                <p class="text-white/80 text-[11px] font-semibold leading-tight mt-1">Handover graduation gowns, wristbands & invitations</p>
              </div>
            </div>
            <span class="material-symbols-outlined text-white/50 group-hover:text-white group-hover:translate-x-1 transition-all">arrow_forward_ios</span>
          </div>
        </div>

        <!-- Desk 3: Trả Lễ Phục -->
        <div 
          @click="router.push('/staff/return-scanner')"
          class="group relative overflow-hidden rounded-3xl bg-gradient-to-r from-fuchsia-500 to-pink-600 p-6 shadow-2xl transition-all duration-300 transform hover:-translate-y-1.5 cursor-pointer border border-white/20"
        >
          <div class="absolute inset-0 bg-white/5 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
          <div class="relative z-10 flex items-center justify-between">
            <div class="flex items-center gap-4">
              <div class="w-16 h-16 rounded-2xl bg-white/20 backdrop-blur-xl flex items-center justify-center border border-white/30 text-white group-hover:scale-110 transition-transform">
                <span class="material-symbols-outlined text-3xl">assignment_return</span>
              </div>
              <div class="text-left">
                <h3 class="text-lg font-black text-white uppercase tracking-tight">3. GOWN RETURN</h3>
                <p class="text-white/80 text-[11px] font-semibold leading-tight mt-1">Accept and verify returned graduation gowns</p>
              </div>
            </div>
            <span class="material-symbols-outlined text-white/50 group-hover:text-white group-hover:translate-x-1 transition-all">arrow_forward_ios</span>
          </div>
        </div>
      </div>
    </div>

    <!-- 2. Locked Dedicated Scanner View -->
    <div v-else class="px-4 max-w-xl mx-auto space-y-4 pb-6 animate-in fade-in duration-300">
      
      <!-- Back to Hub Button -->
      <div class="flex items-center justify-between pt-2">
        <button 
          @click="router.push('/staff/qr-scanner')"
          class="px-4 py-2 rounded-xl bg-white/10 backdrop-blur-xl border border-white/20 text-white hover:bg-white/20 transition-all flex items-center gap-2 text-xs font-bold uppercase tracking-wider"
        >
          <span class="material-symbols-outlined text-sm leading-none">arrow_back</span>
          Back to Hub
        </button>
        <span class="px-3 py-1 bg-white/20 rounded-full text-[10px] font-black text-white uppercase tracking-widest border border-white/10">
          {{ modeTitle }}
        </span>
      </div>

      <!-- Stats & Detect Indicator -->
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
import { computed, onMounted, onUnmounted } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { useStaffQRScanner } from '@/composables/staff/useStaffQRScanner';
import ScannerHeader from '@/components/qr-scanner/ScannerHeader.vue';
import ScannerStats from '@/components/qr-scanner/ScannerStats.vue';
import ScannerBanner from '@/components/qr-scanner/ScannerBanner.vue';
import ScannerViewport from '@/components/qr-scanner/ScannerViewport.vue';
import ScannerLastAction from '@/components/qr-scanner/ScannerLastAction.vue';

const route = useRoute();
const router = useRouter();

// Compute the locked mode based on route path
const fixedMode = computed(() => {
  if (route.path.includes('entry-scanner')) return 'entry';
  if (route.path.includes('logistics-scanner')) return 'logistics';
  if (route.path.includes('return-scanner')) return 'return';
  return 'hub'; // Hub page indicator
});

const isHub = computed(() => fixedMode.value === 'hub');

// Get the descriptive title for each mode
const modeTitle = computed(() => {
  if (fixedMode.value === 'entry') return 'Entry Gate';
  if (fixedMode.value === 'logistics') return 'Gown Collection';
  if (fixedMode.value === 'return') return 'Gown Return';
  return 'Staff Scanner';
});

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
  initListeners
} = useStaffQRScanner(isHub.value ? 'entry' : fixedMode.value);

let cleanup = null;

onMounted(() => {
  if (!isHub.value) {
    cleanup = initListeners();
  }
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
