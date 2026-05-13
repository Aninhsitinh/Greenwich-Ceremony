<template>
  <div class="min-h-screen pb-24 transition-all duration-1000 qr-root" :style="{ background: bgGradient }">

    <!-- ── Header ── -->
    <div class="sticky top-0 z-50 bg-black/20 backdrop-blur-2xl border-b border-white/10 px-4 py-3 flex items-center justify-between">
      <div class="flex items-center gap-3">
        <button @click="$router.back()" class="p-2 rounded-xl bg-white/10 hover:bg-white/20 text-white transition-colors">
          <span class="material-symbols-outlined">arrow_back</span>
        </button>
        <div>
          <h1 class="text-white font-black text-lg leading-none">QR Scanner</h1>
          <p class="text-white/60 text-xs mt-0.5">Staff Ticket Verification</p>
        </div>
      </div>
      <div class="flex items-center gap-2">
        <!-- Color palette indicator -->
        <div class="flex items-center gap-1.5 px-3 py-1.5 bg-white/10 rounded-full border border-white/20">
          <div class="w-2 h-2 rounded-full animate-pulse" :style="{ background: dotColor }"></div>
          <span class="text-white/80 text-xs font-semibold">{{ paletteNames[bgIndex] }}</span>
        </div>
      </div>
    </div>

    <!-- ── Stats Row ── -->
    <div class="px-4 pt-5 pb-3 grid grid-cols-3 gap-3 max-w-xl mx-auto">
      <div v-for="(stat, i) in stats" :key="i"
        class="bg-white/15 backdrop-blur-md rounded-2xl p-4 text-center border border-white/20 shadow-lg">
        <p class="text-3xl font-black text-white">{{ stat.value }}</p>
        <p class="text-white/60 text-xs mt-1 font-semibold">{{ stat.label }}</p>
      </div>
    </div>

    <div class="px-4 max-w-xl mx-auto space-y-4 pb-6">

      <!-- ── Mode Selector ── -->
      <div class="bg-white/15 backdrop-blur-xl rounded-3xl p-1.5 border border-white/20 flex gap-1">
        <button v-for="mode in scanModes" :key="mode.id"
          @click="scanMode = mode.id"
          :class="[
            'flex-1 py-3 px-2 rounded-2xl text-[10px] font-black uppercase tracking-tighter transition-all flex flex-col items-center justify-center gap-1',
            scanMode === mode.id ? 'bg-white text-gray-900 shadow-xl scale-105' : 'text-white/60 hover:text-white hover:bg-white/10'
          ]">
          <span class="material-symbols-outlined text-lg">{{ mode.icon }}</span>
          {{ mode.label }}
        </button>
      </div>

      <!-- ── Scan Result Banner ── -->
      <Transition name="result-slide">
        <div v-if="scanResult" :class="[
          'rounded-2xl p-4 border backdrop-blur-md flex items-center gap-3 shadow-xl',
          scanResult.success
            ? 'bg-emerald-500/20 border-emerald-400/40 text-white'
            : 'bg-red-500/20 border-red-400/40 text-white'
        ]">
          <div class="w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0"
            :class="scanResult.success ? 'bg-emerald-400/30' : 'bg-red-400/30'">
            <span class="material-symbols-outlined text-3xl">{{ scanResult.success ? 'check_circle' : 'cancel' }}</span>
          </div>
          <div class="flex-1">
            <p class="font-black text-base">{{ scanResult.success ? '✓ Action Success' : '✗ Error' }}</p>
            <p class="text-white/80 text-sm">{{ scanResult.message }}</p>
          </div>
        </div>
      </Transition>

      <!-- ── Scanner Card ── -->
      <div class="bg-white/15 backdrop-blur-xl rounded-3xl border border-white/20 shadow-2xl overflow-hidden">

        <!-- Tab switcher -->
        <div class="flex border-b border-white/10">
          <button @click="switchMode('camera')"
            :class="['flex-1 py-3.5 text-sm font-bold transition-colors flex items-center justify-center gap-2',
              activeMode === 'camera' ? 'bg-white/20 text-white border-b-2 border-white' : 'text-white/60 hover:text-white/80']">
            <span class="material-symbols-outlined text-base">videocam</span> Camera
          </button>
          <button @click="switchMode('manual')"
            :class="['flex-1 py-3.5 text-sm font-bold transition-colors flex items-center justify-center gap-2',
              activeMode === 'manual' ? 'bg-white/20 text-white border-b-2 border-white' : 'text-white/60 hover:text-white/80']">
            <span class="material-symbols-outlined text-base">keyboard</span> Manual
          </button>
        </div>

        <!-- CAMERA MODE -->
        <div v-show="activeMode === 'camera'" class="p-4">
          <!-- Scanner viewport -->
          <div class="relative rounded-2xl overflow-hidden bg-black aspect-square mb-4" style="max-height:320px">
            <!-- Real camera feed via html5-qrcode -->
            <div id="qr-reader" class="w-full h-full"></div>

            <!-- Overlay: animated scan line -->
            <div v-if="isScanningCamera && !cameraError" class="absolute inset-0 pointer-events-none">
              <!-- Corner marks -->
              <div class="absolute top-4 left-4 w-8 h-8 border-t-2 border-l-2 border-white rounded-tl-lg"></div>
              <div class="absolute top-4 right-4 w-8 h-8 border-t-2 border-r-2 border-white rounded-tr-lg"></div>
              <div class="absolute bottom-4 left-4 w-8 h-8 border-b-2 border-l-2 border-white rounded-bl-lg"></div>
              <div class="absolute bottom-4 right-4 w-8 h-8 border-b-2 border-r-2 border-white rounded-br-lg"></div>
              <!-- Scan line -->
              <div class="absolute left-6 right-6 h-0.5 bg-gradient-to-r from-transparent via-white to-transparent scan-line"></div>
            </div>

            <!-- Processing flash -->
            <Transition name="flash">
              <div v-if="flashDetected" class="absolute inset-0 bg-white/40 pointer-events-none rounded-2xl"></div>
            </Transition>

            <!-- Error overlay -->
            <div v-if="cameraError" class="absolute inset-0 flex flex-col items-center justify-center bg-black/70 p-6 text-center">
              <span class="material-symbols-outlined text-white/50 text-5xl mb-3">videocam_off</span>
              <p class="text-white text-sm font-semibold">{{ cameraError }}</p>
              <button @click="startCamera" class="mt-4 px-4 py-2 bg-white/20 text-white rounded-xl text-sm font-bold hover:bg-white/30 transition-colors">
                Retry
              </button>
            </div>

            <!-- Idle overlay -->
            <div v-if="!isScanningCamera && !cameraError" class="absolute inset-0 flex flex-col items-center justify-center bg-black/60">
              <span class="material-symbols-outlined text-white/50 text-6xl mb-3">qr_code_scanner</span>
              <p class="text-white/70 text-sm font-semibold">Camera not started</p>
            </div>
          </div>

          <div class="flex gap-2">
            <button v-if="!isScanningCamera" @click="startCamera"
              class="flex-1 py-3 rounded-xl bg-white/20 hover:bg-white/30 text-white font-bold transition-colors flex items-center justify-center gap-2 border border-white/20">
              <span class="material-symbols-outlined text-base">play_arrow</span> Start Camera
            </button>
            <button v-else @click="stopCamera"
              class="flex-1 py-3 rounded-xl bg-red-500/30 hover:bg-red-500/40 text-white font-bold transition-colors flex items-center justify-center gap-2 border border-red-400/30">
              <span class="material-symbols-outlined text-base">stop</span> Stop Camera
            </button>
          </div>
        </div>

        <!-- MANUAL MODE -->
        <div v-show="activeMode === 'manual'" class="p-4">
          <form @submit.prevent="handleManualSubmit" class="space-y-3">
            <div>
              <label class="block text-white/70 text-xs font-bold uppercase tracking-wider mb-2">Student ID or Ticket #</label>
              <input
                v-model="manualInput"
                ref="ticketInput"
                type="text"
                placeholder="Ex: SV12345 or TICKET-..."
                class="w-full px-4 py-3.5 bg-white/10 border border-white/20 rounded-xl text-white font-mono text-sm placeholder-white/30 focus:outline-none focus:ring-2 focus:ring-white/50 focus:border-white/40 transition-all"
                @input="manualInput = manualInput.toUpperCase()"
                autocomplete="off"
              />
            </div>
            <button type="submit" :disabled="scanning || !manualInput.trim()"
              class="w-full py-3.5 rounded-xl font-black text-base transition-all disabled:opacity-40 disabled:cursor-not-allowed flex items-center justify-center gap-2 shadow-lg"
              :class="scanning ? 'bg-white/20 text-white' : 'bg-white text-gray-900 hover:bg-white/90'">
              <div v-if="scanning" class="w-5 h-5 border-2 border-gray-400 border-t-transparent rounded-full animate-spin"></div>
              <template v-else>
                <span class="material-symbols-outlined">qr_code_scanner</span>
                Process Action
              </template>
            </button>
          </form>
        </div>
      </div>

      <!-- ── Last Scanned / Status Info ── -->
      <Transition name="slide-up">
        <div v-if="lastActionData" class="bg-white/15 backdrop-blur-xl rounded-3xl border border-white/20 shadow-xl overflow-hidden">
          <div class="px-5 py-4 border-b border-white/10 flex items-center gap-3">
            <div class="w-10 h-10 rounded-xl bg-white/20 flex items-center justify-center">
              <span class="material-symbols-outlined text-white text-lg">person</span>
            </div>
            <div>
              <p class="text-white font-bold text-sm">Last Action Info</p>
              <p class="text-white/50 text-xs">{{ scanMode === 'entry' ? 'Entry Verification' : (scanMode === 'logistics' ? 'Logistics Handover' : 'Quick Return') }}</p>
            </div>
          </div>
          <div class="px-5 py-4 space-y-3">
            <InfoRow label="Student" :value="lastActionData.fullName || lastActionData.userId?.fullName || 'N/A'" />
            <InfoRow label="Student ID" :value="lastActionData.studentId || lastActionData.userId?.studentId || 'N/A'" />
            <InfoRow v-if="lastActionData.major || lastActionData.userId?.major"
              label="Major" :value="lastActionData.major || lastActionData.userId?.major" />
            
            <div v-if="scanMode === 'logistics'" class="pt-2 mt-2 border-t border-white/10 space-y-1">
               <div class="flex justify-between items-center text-[10px] text-white/50">
                  <span>Wristband & Invitation</span>
                  <span class="text-emerald-400 font-bold">READY TO HANDOVER</span>
               </div>
               <div class="flex justify-between items-center text-[10px] text-white/50">
                  <span>Gown</span>
                  <span class="text-emerald-400 font-bold">READY TO HANDOVER</span>
               </div>
            </div>
            
            <div v-if="scanMode === 'return'" class="pt-2 mt-2 border-t border-white/10 text-center">
               <span class="text-[10px] font-bold text-emerald-400 uppercase tracking-widest animate-pulse">✓ Lễ phục đã thu hồi thành công</span>
            </div>
          </div>
        </div>
      </Transition>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted, defineComponent, h } from 'vue';
import { useAuthStore } from '@/stores/auth';
import api from '@/services/api';
import { Html5Qrcode } from 'html5-qrcode';
import { io } from 'socket.io-client';

// ── Inline sub-component for info rows ──
const InfoRow = defineComponent({
  props: { label: String, value: String, mono: Boolean },
  setup(props) {
    return () => h('div', { class: 'flex justify-between items-center' }, [
      h('span', { class: 'text-white/50 text-sm' }, props.label),
      h('span', { class: `font-semibold text-white text-sm ${props.mono ? 'font-mono text-xs' : ''}` }, props.value)
    ]);
  }
});

const authStore = useAuthStore();
const user = computed(() => authStore.user);

// ── State ──
const manualInput = ref('');
const ticketInput = ref(null);
const scanning = ref(false);
const scanResult = ref(null);
const lastActionData = ref(null);
const activeMode = ref('camera');
const isScanningCamera = ref(false);
const cameraError = ref('');
const flashDetected = ref(false);
let html5QrCode = null;
let scanCooldown = false; // Prevents double-scan

// ── New Modes ──
const scanMode = ref('auto'); // 'auto', 'entry', 'logistics', 'return'
const scanModes = [
  { id: 'auto', label: 'Auto-Detect', icon: 'auto_awesome' },
  { id: 'entry', label: 'Entry Check-in', icon: 'login' },
  { id: 'logistics', label: 'Gown/Wristband', icon: 'checkroom' },
  { id: 'return', label: 'Quick Return', icon: 'assignment_return' },
];

// ── Stats ──
const actionCount = ref(0);
const totalSuccess = ref(0);
const totalError = ref(0);
const stats = computed(() => [
  { value: actionCount.value, label: 'Actions Today' },
  { value: totalSuccess.value, label: 'Success' },
  { value: totalError.value, label: 'Error' },
]);

// ── Background color cycle (matches app theme) ──
const palettes = [
  { from: '#1e1b4b', via: '#312e81', to: '#4338ca', dot: '#818cf8', name: 'Midnight Indigo' },
  { from: '#0f172a', via: '#1e3a5f', to: '#0c4a6e', dot: '#38bdf8', name: 'Deep Ocean' },
  { from: '#1a0533', via: '#3b0764', to: '#6b21a8', dot: '#c084fc', name: 'Royal Violet' },
  { from: '#042f2e', via: '#134e4a', to: '#0f766e', dot: '#2dd4bf', name: 'Emerald Depth' },
  { from: '#1c1917', via: '#292524', to: '#44403c', dot: '#d6d3d1', name: 'Obsidian' },
  { from: '#1e3a5f', via: '#1e40af', to: '#1d4ed8', dot: '#93c5fd', name: 'Sapphire' },
];
const bgIndex = ref(0);
const dotColor = computed(() => palettes[bgIndex.value].dot);
const paletteNames = palettes.map(p => p.name);
const bgGradient = computed(() => {
  const p = palettes[bgIndex.value];
  return `linear-gradient(135deg, ${p.from} 0%, ${p.via} 50%, ${p.to} 100%)`;
});

let colorTimer = null;
const startColorCycle = () => {
  colorTimer = setInterval(() => {
    bgIndex.value = (bgIndex.value + 1) % palettes.length;
  }, 8000); // đổi mỗi 8 giây
};

// ── Camera controls ──
const startCamera = async () => {
  cameraError.value = '';
  isScanningCamera.value = true;
  try {
    if (!html5QrCode) html5QrCode = new Html5Qrcode('qr-reader');

    // High-performance config: high fps, tight scan area for speed
    const config = {
      fps: 30,               // Tăng từ 10 → 30fps để nhạy hơn
      qrbox: { width: 240, height: 240 },
      aspectRatio: 1.0,
      disableFlip: false,
      experimentalFeatures: {
        useBarCodeDetectorIfSupported: true  // Dùng native BarcodeDetector nếu có (nhanh hơn ~3x)
      }
    };

    await html5QrCode.start(
      { facingMode: 'environment' },
      config,
      onScanSuccess,
      () => {} // Bỏ qua lỗi scan thông thường (mỗi frame không có QR)
    );
  } catch (err) {
    cameraError.value = 'Camera access denied. Allow camera permission or use manual input.';
    isScanningCamera.value = false;
  }
};

const stopCamera = async () => {
  if (html5QrCode?.isScanning) {
    try { await html5QrCode.stop(); } catch (e) {}
  }
  isScanningCamera.value = false;
};

const onScanSuccess = async (decodedText) => {
  if (scanCooldown || scanning.value) return;
  scanCooldown = true;

  // Flash visual feedback
  flashDetected.value = true;
  setTimeout(() => { flashDetected.value = false; }, 200);
  playSound('beep');

  // Pause scanner
  try { html5QrCode?.pause(); } catch (e) {}

  // Extract ID/Ticket from QR
  let userId = null;
  let ticketId = null;
  let rawText = decodedText;

  try {
    const parsed = JSON.parse(decodedText);
    if (parsed?.userId) userId = parsed.userId;
    if (parsed?.ticketNumber) ticketId = parsed.ticketNumber;
  } catch (_) {
    // If not JSON, treat as raw ticket number or student ID
    if (decodedText.includes('GRAD-')) ticketId = decodedText;
    else rawText = decodedText;
  }

  await performAction({ userId, ticketNumber: ticketId, rawText });

  // Resume after cooldown
  setTimeout(() => {
    scanCooldown = false;
    try { if (isScanningCamera.value) html5QrCode?.resume(); } catch (e) {}
  }, 1200);
};

const switchMode = (mode) => {
  activeMode.value = mode;
  if (mode === 'camera') {
    startCamera();
  } else {
    stopCamera();
    setTimeout(() => ticketInput.value?.focus(), 150);
  }
};

const handleManualSubmit = async () => {
    if (!manualInput.value.trim()) return;
    await performAction({ rawText: manualInput.value.trim() });
    manualInput.value = '';
};

// ── Action Performer ──
const performAction = async ({ userId, ticketNumber, rawText }) => {
  scanning.value = true;
  scanResult.value = null;

  try {
    let response;
    
    let finalMode = scanMode.value;
    let targetUserId = userId;

    // Smart Auto-Detect logic
    if (finalMode === 'auto') {
      try {
        const parsed = JSON.parse(rawText);
        if (parsed.type === 'logistics') finalMode = 'logistics';
        else if (parsed.type === 'gown_return') finalMode = 'return';
        else if (parsed.type === 'entry' || parsed.ticketNumber) finalMode = 'entry';
        
        targetUserId = parsed.userId;
      } catch (e) {
        // Fallback for non-JSON text (likely Ticket Number or Student ID)
        if (rawText.startsWith('TICKET-')) finalMode = 'entry';
        else finalMode = 'logistics'; // Default fallback
      }
    }

    let parsedData = null;
    try {
      parsedData = JSON.parse(rawText);
    } catch (e) {}

    if (finalMode === 'entry') {
      response = await api.post('/tickets/scan', { ticketNumber: ticketNumber || rawText, userId: targetUserId });
    } else if (finalMode === 'logistics') {
      response = await api.post('/scan/logistics', { 
        userId: targetUserId, 
        studentId: rawText,
        size: parsedData?.size 
      });
    } else if (finalMode === 'return') {
      response = await api.post('/scan/return', { userId: targetUserId, studentId: rawText });
    }

    if (response?.data?.success) {
      const data = response.data.data;
      scanResult.value = { success: true, message: response.data.message };
      // In Vue 3 script setup, ref assignment is .value
      lastActionData.value = data.student || data.ticket || data;
      
      totalSuccess.value++;
      actionCount.value++;
      playSound('success');

      // Socket notification for entry mode
      if (scanMode.value === 'entry') {
        const ticket = data.ticket;
        const socket = window._ceremonySocket;
        if (socket?.connected) {
          socket.emit('ceremony:ticket_scanned', {
            id: ticket.id,
            studentName: ticket.userId?.fullName,
            studentId: ticket.userId?.studentId,
            major: ticket.userId?.major,
            seatNumber: ticket.seatList || ticket.seatNumber || null,
            ticketNumber: ticket.ticketNumber,
            scannedBy: user.value?.fullName,
            timestamp: new Date()
          });
        }
      }
    }
  } catch (err) {
    const errData = err.response?.data;
    scanResult.value = { success: false, message: errData?.message || 'Action failed' };
    totalError.value++;
    actionCount.value++;
    playSound('error');
  } finally {
    scanning.value = false;
    setTimeout(() => {
      scanResult.value = null;
      if (activeMode.value === 'manual') ticketInput.value?.focus();
    }, 4000);
  }
};

// ── Audio ──
const playSound = (type) => {
  try {
    const ctx = new (window.AudioContext || window.webkitAudioContext)();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.connect(gain);
    gain.connect(ctx.destination);
    if (type === 'success') {
      osc.type = 'sine';
      osc.frequency.setValueAtTime(880, ctx.currentTime);
      osc.frequency.setValueAtTime(1100, ctx.currentTime + 0.1);
      gain.gain.setValueAtTime(0.4, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.3);
      osc.start(); osc.stop(ctx.currentTime + 0.3);
    } else if (type === 'error') {
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(280, ctx.currentTime);
      gain.gain.setValueAtTime(0.4, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.4);
      osc.start(); osc.stop(ctx.currentTime + 0.4);
    } else {
      osc.type = 'sine';
      osc.frequency.setValueAtTime(1400, ctx.currentTime);
      gain.gain.setValueAtTime(0.2, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.08);
      osc.start(); osc.stop(ctx.currentTime + 0.08);
    }
  } catch (_) {}
};

const formatTime = (d) => d ? new Date(d).toLocaleString('en-GB', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' }) : '';

// ── Socket ──
let ceremonySocket = null;
const initSocket = () => {
  const base = import.meta.env.VITE_API_URL?.replace('/api', '') || 'http://localhost:5000';
  ceremonySocket = io(base, { transports: ['websocket', 'polling'] });
  ceremonySocket.on('connect', () => {
    ceremonySocket.emit('join', { userId: user.value?.id, role: 'staff' });
    ceremonySocket.emit('ceremony:join', { role: 'staff', name: user.value?.fullName });
    window._ceremonySocket = ceremonySocket;
  });
};

onMounted(() => {
  initSocket();
  startColorCycle();
  // Auto-start camera
  setTimeout(() => startCamera(), 300);
});

onUnmounted(() => {
  stopCamera();
  if (html5QrCode) { try { html5QrCode.clear(); } catch (_) {} }
  if (ceremonySocket) ceremonySocket.disconnect();
  if (colorTimer) clearInterval(colorTimer);
  window._ceremonySocket = null;
});
</script>

<style scoped>
/* Scan line animation */
.scan-line {
  top: 20%;
  animation: scanMove 2s ease-in-out infinite;
}
@keyframes scanMove {
  0%, 100% { top: 20%; opacity: 0.8; }
  50% { top: 78%; opacity: 1; }
}

/* Result transitions */
.result-slide-enter-active { transition: all 0.3s cubic-bezier(0.34, 1.56, 0.64, 1); }
.result-slide-leave-active { transition: all 0.2s ease-in; }
.result-slide-enter-from { opacity: 0; transform: translateY(-16px) scale(0.95); }
.result-slide-leave-to { opacity: 0; transform: translateY(-8px); }

.slide-up-enter-active { transition: all 0.4s cubic-bezier(0.34, 1.56, 0.64, 1); }
.slide-up-leave-active { transition: all 0.2s ease-in; }
.slide-up-enter-from { opacity: 0; transform: translateY(20px); }
.slide-up-leave-to { opacity: 0; }

.flash-enter-active, .flash-leave-active { transition: opacity 0.15s ease; }
.flash-enter-from, .flash-leave-to { opacity: 0; }

/* Force hide html5-qrcode internal UI elements we don't need */
:deep(#qr-reader__scan_region) { border: none !important; }
:deep(#qr-reader__header_message) { display: none !important; }
:deep(#qr-reader__status_span) { display: none !important; }
:deep(#qr-reader__camera_permission_button) { display: none !important; }
:deep(#qr-reader__dashboard) { display: none !important; }
:deep(#qr-reader img) { display: none !important; }
:deep(#qr-reader video) { width: 100% !important; height: 100% !important; object-fit: cover; border-radius: 16px; }
</style>
