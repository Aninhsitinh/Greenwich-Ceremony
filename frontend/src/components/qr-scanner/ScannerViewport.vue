<template>
  <div class="bg-white/15 backdrop-blur-xl rounded-3xl border border-white/20 shadow-2xl overflow-hidden">
    <!-- Tab switcher -->
    <div class="flex border-b border-white/10">
      <button @click="$emit('switch-mode', 'camera')"
        :class="['flex-1 py-3.5 text-sm font-bold transition-colors flex items-center justify-center gap-2',
          activeMode === 'camera' ? 'bg-white/20 text-white border-b-2 border-white' : 'text-white/60 hover:text-white/80']">
        <span class="material-symbols-outlined text-base">videocam</span> {{ $t('staff.qr_scanner_view.camera') }}
      </button>
      <button @click="$emit('switch-mode', 'manual')"
        :class="['flex-1 py-3.5 text-sm font-bold transition-colors flex items-center justify-center gap-2',
          activeMode === 'manual' ? 'bg-white/20 text-white border-b-2 border-white' : 'text-white/60 hover:text-white/80']">
        <span class="material-symbols-outlined text-base">keyboard</span> {{ $t('staff.qr_scanner_view.manual') }}
      </button>
    </div>

    <!-- CAMERA MODE -->
    <div v-show="activeMode === 'camera'" class="p-4">
      <!-- Scanner viewport -->
      <div class="relative rounded-2xl overflow-hidden bg-black aspect-square mb-4 mx-auto" style="max-width:320px; max-height:320px">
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
          <div class="absolute left-6 right-6 h-0.5 bg-gradient-to-r from-transparent via-[#4da6ff] to-transparent scan-line shadow-[0_0_8px_#4da6ff]"></div>
        </div>

        <!-- Processing flash -->
        <Transition name="flash">
          <div v-if="flashDetected" class="absolute inset-0 bg-white/40 pointer-events-none rounded-2xl"></div>
        </Transition>

        <!-- Floating Flashlight button -->
        <button 
          v-if="isScanningCamera && !cameraError && torchSupported" 
          @click="$emit('toggle-torch')" 
          type="button"
          class="absolute top-4 right-4 z-10 p-2.5 rounded-full bg-black/60 backdrop-blur border border-white/20 text-white hover:bg-black/80 transition-all active:scale-95 flex items-center justify-center shadow-lg"
          title="Toggle Flashlight"
        >
          <span class="material-symbols-outlined text-lg leading-none">
            {{ isTorchOn ? 'flash_on' : 'flash_off' }}
          </span>
        </button>

        <!-- Floating Zoom controller -->
        <div 
          v-if="isScanningCamera && !cameraError && zoomSupported" 
          class="absolute bottom-4 left-4 right-4 z-10 bg-black/60 backdrop-blur border border-white/10 rounded-xl px-3 py-1.5 flex items-center gap-2"
        >
          <span class="material-symbols-outlined text-white/70 text-xs select-none">zoom_out</span>
          <input 
            type="range" 
            :min="zoomMin" 
            :max="zoomMax" 
            step="0.1" 
            :value="zoomValue" 
            @input="$emit('set-zoom', $event.target.value)"
            class="flex-1 accent-white h-0.5 bg-white/20 rounded-lg appearance-none cursor-pointer"
          />
          <span class="material-symbols-outlined text-white/70 text-xs select-none">zoom_in</span>
          <span class="text-white text-[9px] font-black w-6 text-right select-none font-display">{{ parseFloat(zoomValue).toFixed(1) }}x</span>
        </div>

        <!-- Error overlay -->
        <div v-if="cameraError" class="absolute inset-0 flex flex-col items-center justify-center bg-black/70 p-6 text-center">
          <span class="material-symbols-outlined text-white/50 text-5xl mb-3">videocam_off</span>
          <p class="text-white text-sm font-semibold">{{ cameraError }}</p>
          <button @click="$emit('start-camera')" class="mt-4 px-4 py-2 bg-white/20 text-white rounded-xl text-sm font-bold hover:bg-white/30 transition-colors">
            {{ $t('staff.qr_scanner_view.retry') }}
          </button>
        </div>

        <!-- Idle overlay -->
        <div v-if="!isScanningCamera && !cameraError" class="absolute inset-0 flex flex-col items-center justify-center bg-black/60">
          <span class="material-symbols-outlined text-white/50 text-6xl mb-3">qr_code_scanner</span>
          <p class="text-white/70 text-sm font-semibold">{{ $t('staff.qr_scanner_view.camera_not_started') }}</p>
        </div>
      </div>

      <div class="flex gap-2">
        <button v-if="!isScanningCamera" @click="$emit('start-camera')"
          class="flex-1 py-3 rounded-xl bg-[#003087]/80 hover:bg-[#0052CC] text-white font-bold transition-colors flex items-center justify-center gap-2 border border-blue-400/30 backdrop-blur-md shadow-lg shadow-blue-900/20">
          <span class="material-symbols-outlined text-base">play_arrow</span> {{ $t('staff.qr_scanner_view.start_camera') }}
        </button>
        <button v-else @click="$emit('stop-camera')"
          class="flex-1 py-3 rounded-xl bg-red-500/30 hover:bg-red-500/40 text-white font-bold transition-colors flex items-center justify-center gap-2 border border-red-400/30">
          <span class="material-symbols-outlined text-base">stop</span> {{ $t('staff.qr_scanner_view.stop_camera') }}
        </button>
      </div>
    </div>

    <!-- MANUAL MODE -->
    <div v-show="activeMode === 'manual'" class="p-4">
      <form @submit.prevent="$emit('submit')" class="space-y-3">
        <div>
          <label class="block text-white/70 text-xs font-bold uppercase tracking-wider mb-2">{{ $t('staff.qr_scanner_view.student_id_ticket') }}</label>
          <input
            :value="manualInput"
            @input="$emit('update:manualInput', $event.target.value.toUpperCase())"
            ref="ticketInput"
            type="text"
            :placeholder="$t('staff.qr_scanner_view.input_placeholder')"
            class="w-full px-4 py-3.5 bg-white/10 border border-white/20 rounded-xl text-white font-mono text-sm placeholder-white/30 focus:outline-none focus:ring-2 focus:ring-white/50 focus:border-white/40 transition-all"
            autocomplete="off"
          />
        </div>
        <button type="submit" :disabled="scanning || !manualInput.trim()"
          class="w-full py-3.5 rounded-xl font-black text-base transition-all disabled:opacity-40 disabled:cursor-not-allowed flex items-center justify-center gap-2 shadow-lg shadow-blue-900/20 border border-blue-400/20"
          :class="scanning ? 'bg-blue-900/50 text-white border-blue-800' : 'bg-gradient-to-r from-[#003087] to-[#0052CC] text-white hover:brightness-110'">
          <div v-if="scanning" class="w-5 h-5 border-2 border-gray-400 border-t-transparent rounded-full animate-spin"></div>
          <template v-else>
            <span class="material-symbols-outlined">qr_code_scanner</span>
            {{ $t('staff.qr_scanner_view.process_action') }}
          </template>
        </button>
      </form>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue';

defineProps({
  activeMode: {
    type: String,
    required: true
  },
  isScanningCamera: {
    type: Boolean,
    required: true
  },
  cameraError: {
    type: String,
    required: true
  },
  flashDetected: {
    type: Boolean,
    required: true
  },
  manualInput: {
    type: String,
    required: true
  },
  scanning: {
    type: Boolean,
    required: true
  },
  
  // Torch (Flashlight)
  torchSupported: {
    type: Boolean,
    default: false
  },
  isTorchOn: {
    type: Boolean,
    default: false
  },

  // Zoom
  zoomSupported: {
    type: Boolean,
    default: false
  },
  zoomMin: {
    type: Number,
    default: 1
  },
  zoomMax: {
    type: Number,
    default: 10
  },
  zoomValue: {
    type: Number,
    default: 1
  }
});

defineEmits([
  'update:manualInput', 
  'switch-mode', 
  'start-camera', 
  'stop-camera', 
  'submit',
  'toggle-torch',
  'set-zoom'
]);

const ticketInput = ref(null);

defineExpose({
  ticketInput
});
</script>

<style scoped>
.scan-line {
  top: 20%;
  animation: scanMove 2s ease-in-out infinite;
}
@keyframes scanMove {
  0%, 100% { top: 20%; opacity: 0.8; }
  50% { top: 78%; opacity: 1; }
}

.flash-enter-active, .flash-leave-active { transition: opacity 0.15s ease; }
.flash-enter-from, .flash-leave-to { opacity: 0; }
</style>
