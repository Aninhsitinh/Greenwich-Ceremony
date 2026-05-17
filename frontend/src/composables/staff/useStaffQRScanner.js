import { ref, computed } from 'vue';
import { useAuthStore } from '@/stores/auth';
import api from '@/services/api';
import { Html5Qrcode } from 'html5-qrcode';
import { io } from 'socket.io-client';

export function useStaffQRScanner(fixedMode = 'auto') {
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

  // ── Scan Mode ──
  const scanMode = ref(fixedMode);

  // ── Stats ──
  const actionCount = ref(0);
  const totalSuccess = ref(0);
  const totalError = ref(0);
  const stats = computed(() => [
    { value: actionCount.value, label: 'Actions Today' },
    { value: totalSuccess.value, label: 'Success' },
    { value: totalError.value, label: 'Error' },
  ]);

  // ── Background color cycle ──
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
    }, 8000);
  };

  // ── Camera controls ──
  const startCamera = async () => {
    cameraError.value = '';
    isScanningCamera.value = true;
    try {
      if (!html5QrCode) html5QrCode = new Html5Qrcode('qr-reader');

      const config = {
        fps: 20, // 20 FPS is optimal for low CPU utilization and fast detection
        qrbox: (width, height) => {
          const minDim = Math.min(width, height);
          return { width: minDim * 0.85, height: minDim * 0.85 }; // Scan 85% of viewfinder for huge scan region
        },
        aspectRatio: 1.0,
        disableFlip: false,
        experimentalFeatures: {
          useBarCodeDetectorIfSupported: true
        }
      };

      await html5QrCode.start(
        { facingMode: 'environment' },
        config,
        onScanSuccess,
        () => {}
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

    flashDetected.value = true;
    setTimeout(() => { flashDetected.value = false; }, 150);
    playSound('beep');

    try { html5QrCode?.pause(); } catch (e) {}

    let userId = null;
    let ticketId = null;
    let rawText = decodedText;

    try {
      const parsed = JSON.parse(decodedText);
      if (parsed?.userId) userId = parsed.userId;
      if (parsed?.ticketNumber) ticketId = parsed.ticketNumber;
    } catch (_) {
      if (decodedText.includes('GRAD-')) ticketId = decodedText;
      else rawText = decodedText;
    }

    await performAction({ userId, ticketNumber: ticketId, rawText });

    setTimeout(() => {
      scanCooldown = false;
      try { if (isScanningCamera.value) html5QrCode?.resume(); } catch (e) {}
    }, 700); // 700ms cooldown makes consecutive scanning extremely snappy!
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

  const performAction = async ({ userId, ticketNumber, rawText }) => {
    scanning.value = true;
    scanResult.value = null;

    try {
      let finalMode = scanMode.value;
      let targetUserId = userId;
      let response;

      let parsedData = null;
      try {
        parsedData = JSON.parse(rawText);
        targetUserId = parsedData.userId || targetUserId;
      } catch (e) {}

      // Smart dynamic routing if mode is Auto
      if (scanMode.value === 'auto') {
        if (parsedData) {
          if (parsedData.type === 'logistics') finalMode = 'logistics';
          else if (parsedData.type === 'gown_return') finalMode = 'return';
          else if (parsedData.type === 'entry' || parsedData.ticketNumber) finalMode = 'entry';
        } else {
          if (rawText.startsWith('GRAD-') || rawText.startsWith('TICKET-') || rawText.startsWith('eyJ')) {
            finalMode = 'entry';
          } else {
            // Default fallback if we cannot parse
            finalMode = 'entry';
          }
        }
      }

      if (finalMode === 'entry') {
        response = await api.post('/tickets/scan', { ticketNumber: ticketNumber || rawText, userId: targetUserId });
      } else if (finalMode === 'logistics') {
        response = await api.post('/scan/logistics', { 
          userId: targetUserId, 
          studentId: parsedData?.studentId || rawText,
          size: parsedData?.size 
        });
      } else if (finalMode === 'return') {
        response = await api.post('/scan/return', { 
          userId: targetUserId, 
          studentId: parsedData?.studentId || rawText 
        });
      }

      if (response?.data?.success) {
        const data = response.data.data;
        scanResult.value = { success: true, message: response.data.message };
        lastActionData.value = data.student || data.ticket || data;
        
        totalSuccess.value++;
        actionCount.value++;
        playSound('success');

        if (finalMode === 'entry') {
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

  const initListeners = () => {
    initSocket();
    startColorCycle();
    setTimeout(() => startCamera(), 300);

    return () => {
      stopCamera();
      if (html5QrCode) { try { html5QrCode.clear(); } catch (_) {} }
      if (ceremonySocket) ceremonySocket.disconnect();
      if (colorTimer) clearInterval(colorTimer);
      window._ceremonySocket = null;
    };
  };

  return {
    manualInput,
    ticketInput,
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
  };
}
