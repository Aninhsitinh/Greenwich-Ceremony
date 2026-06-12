import { ref, computed } from 'vue';
import { useI18n } from 'vue-i18n';
import { useAuthStore } from '@/stores/auth';
import api from '@/services/api';
import { Html5Qrcode, Html5QrcodeSupportedFormats } from 'html5-qrcode';
import { io } from 'socket.io-client';
import { useToast } from 'vue-toastification';

export function useStaffQRScanner(fixedMode = 'entry') {
  const { t } = useI18n();
  const authStore = useAuthStore();
  const user = computed(() => authStore.user);
  const toast = useToast();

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

  // ── Camera capabilities (Flash / Zoom) ──
  const torchSupported = ref(false);
  const isTorchOn = ref(false);
  const zoomSupported = ref(false);
  const zoomMin = ref(1);
  const zoomMax = ref(1);
  const zoomValue = ref(1);

  // ── Offline Mode State ──
  const offlineScans = ref([]);
  const syncStatus = ref(navigator.onLine ? 'online' : 'offline');

  // ── Scan Mode ──
  const scanMode = ref(fixedMode);

  // ── Stats ──
  const actionCount = ref(0);
  const totalSuccess = ref(0);
  const totalError = ref(0);
  const stats = computed(() => [
    { value: actionCount.value, label: t('staff.qr_scanner_view.actions_today', 'Actions Today') },
    { value: totalSuccess.value, label: t('staff.qr_scanner_view.success_label', 'Success') },
    { value: totalError.value, label: t('staff.qr_scanner_view.error_label', 'Error') },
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
        fps: 30, // 30 FPS for ultra-responsive and fluid scanning
        qrbox: (width, height) => {
          const minDim = Math.min(width, height);
          return { width: minDim * 0.9, height: minDim * 0.9 }; // Scan 90% of viewfinder
        },
        aspectRatio: 1.0,
        disableFlip: false,
        formatsToSupport: [ Html5QrcodeSupportedFormats.QR_CODE ], // Only scan QR codes to reduce CPU load & speed up decode time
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

      // Read camera track capabilities after initialization
      setTimeout(() => {
        try {
          const track = html5QrCode.getRunningTrack();
          if (track) {
            const capabilities = track.getCapabilities();
            
            // Check torch (flashlight) capability
            if ('torch' in capabilities) {
              torchSupported.value = true;
              isTorchOn.value = false;
            } else {
              torchSupported.value = false;
            }

            // Check zoom capability
            if ('zoom' in capabilities) {
              zoomSupported.value = true;
              zoomMin.value = capabilities.zoom.min || 1;
              zoomMax.value = capabilities.zoom.max || 10;
              zoomValue.value = capabilities.zoom.min || 1;
            } else {
              zoomSupported.value = false;
            }
          }
        } catch (e) {
          console.warn('Failed to get camera capabilities:', e);
        }
      }, 600);
    } catch (err) {
      cameraError.value = t('staff.qr_scanner_view.camera_access_denied', 'Camera access denied. Allow camera permission or use manual input.');
      isScanningCamera.value = false;
    }
  };

  const stopCamera = async () => {
    if (html5QrCode?.isScanning) {
      try { await html5QrCode.stop(); } catch (e) {}
    }
    isScanningCamera.value = false;
    torchSupported.value = false;
    isTorchOn.value = false;
    zoomSupported.value = false;
  };

  const toggleTorch = async () => {
    if (!html5QrCode || !torchSupported.value) return;
    try {
      const nextState = !isTorchOn.value;
      await html5QrCode.applyVideoConstraints({
        advanced: [{ torch: nextState }]
      });
      isTorchOn.value = nextState;
    } catch (e) {
      console.error('Failed to toggle torch:', e);
      toast.error('Flashlight could not be toggled on this device');
    }
  };

  const setZoom = async (val) => {
    if (!html5QrCode || !zoomSupported.value) return;
    try {
      const parsedVal = parseFloat(val);
      await html5QrCode.applyVideoConstraints({
        advanced: [{ zoom: parsedVal }]
      });
      zoomValue.value = parsedVal;
    } catch (e) {
      console.error('Failed to set zoom:', e);
    }
  };

  const onScanSuccess = async (decodedText) => {
    if (scanCooldown || scanning.value) return;
    scanCooldown = true;

    flashDetected.value = true;
    setTimeout(() => { flashDetected.value = false; }, 150);
    playSound('beep');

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
    }, 1500); // 1.5s cooldown gives visual feedback time and avoids double-triggering without freezing video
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

    let finalMode = scanMode.value;
    let targetUserId = userId;
    let parsedData = null;

    try {
      try {
        parsedData = JSON.parse(rawText);
        targetUserId = parsedData.userId || targetUserId;
      } catch (e) {}

      let response;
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
      // Check if it is a network failure (no connection or timeout)
      const isNetworkError = !navigator.onLine || 
                             err.message === 'Network Error' || 
                             err.code === 'ERR_NETWORK' || 
                             err.code === 'ECONNABORTED' ||
                             err.response === undefined;

      if (isNetworkError) {
        // Save scan in local storage queue
        const scanPayload = {
          id: `off-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
          userId: targetUserId,
          ticketNumber: ticketNumber,
          rawText: rawText,
          mode: finalMode,
          scannedAt: new Date().toISOString(),
          studentId: parsedData?.studentId || rawText
        };

        offlineScans.value.push(scanPayload);
        localStorage.setItem('offline_scans_queue', JSON.stringify(offlineScans.value));

        scanResult.value = { 
          success: true, 
          message: t('staff.qr_scanner_view.saved_offline_sync_pending', 'Saved offline (Sync pending...)') 
        };

        lastActionData.value = {
          studentId: parsedData?.studentId || rawText,
          fullName: t('staff.qr_scanner_view.offline_record', 'Offline Record'),
          status: t('staff.qr_scanner_view.pending_sync', 'Pending Sync')
        };

        totalSuccess.value++;
        actionCount.value++;
        playSound('success');
        toast.warning(t('staff.qr_scanner_view.saved_offline_cache', 'Saved to offline cache! (No internet connection)'));
      } else {
        const errData = err.response?.data;
        scanResult.value = { success: false, message: errData?.message || t('staff.qr_scanner_view.action_failed', 'Action failed') };
        totalError.value++;
        actionCount.value++;
        playSound('error');
      }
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
    ceremonySocket = io(base, { 
      transports: ['websocket', 'polling'],
      auth: { token: authStore.token }
    });
    ceremonySocket.on('connect', () => {
      ceremonySocket.emit('join', { userId: user.value?.id, role: 'staff' });
      ceremonySocket.emit('ceremony:join', { role: 'staff', name: user.value?.fullName });
      window._ceremonySocket = ceremonySocket;
    });
  };

  // ── Offline Loading and Syncing ──
  const loadOfflineScans = () => {
    try {
      const stored = localStorage.getItem('offline_scans_queue');
      if (stored) {
        offlineScans.value = JSON.parse(stored);
      }
    } catch (e) {
      console.error('Failed to load offline scans:', e);
    }
  };

  const syncOfflineScans = async () => {
    if (offlineScans.value.length === 0 || syncStatus.value === 'syncing') return;

    if (!navigator.onLine) {
      toast.warning(t('staff.qr_scanner_view.device_offline_paused', 'Device is still offline. Synchronization paused.'));
      return;
    }

    syncStatus.value = 'syncing';
    const totalToSync = offlineScans.value.length;
    toast.info(t('staff.qr_scanner_view.syncing_offline_scans', { count: totalToSync }, `Synchronizing ${totalToSync} offline scans...`));

    const queue = [...offlineScans.value];
    const failedScans = [];

    for (const scan of queue) {
      try {
        let response;
        if (scan.mode === 'entry') {
          response = await api.post('/tickets/scan', { 
            ticketNumber: scan.ticketNumber || scan.rawText, 
            userId: scan.userId 
          });
        } else if (scan.mode === 'logistics') {
          response = await api.post('/scan/logistics', { 
            userId: scan.userId, 
            studentId: scan.studentId || scan.rawText 
          });
        } else if (scan.mode === 'return') {
          response = await api.post('/scan/return', { 
            userId: scan.userId, 
            studentId: scan.studentId || scan.rawText 
          });
        }

        if (response?.data?.success || response?.status === 200) {
          // Success, do nothing (keep removed from queue)
        } else {
          failedScans.push(scan);
        }
      } catch (err) {
        console.error('Sync error:', err);
        const isNetError = !navigator.onLine || 
                           err.message === 'Network Error' || 
                           err.code === 'ERR_NETWORK' ||
                           err.response === undefined;

        if (isNetError) {
          // Network dropped mid-sync, push remaining scans back
          failedScans.push(...queue.slice(queue.indexOf(scan)));
          break;
        } else {
          // Validation error (already scanned, invalid, etc.) - report but skip to avoid blockage
          toast.error(t('staff.qr_scanner_view.sync_warning', { error: err.response?.data?.message || t('staff.qr_scanner_view.invalid_scan_record', 'Invalid scan record') }, 'Sync warning: {error}'));
        }
      }
    }

    offlineScans.value = failedScans;
    localStorage.setItem('offline_scans_queue', JSON.stringify(failedScans));
    syncStatus.value = navigator.onLine ? 'online' : 'offline';

    if (failedScans.length === 0) {
      toast.success(t('staff.qr_scanner_view.sync_success', { count: totalToSync }, `Successfully synchronized all ${totalToSync} scans!`));
    } else {
      toast.warning(t('staff.qr_scanner_view.sync_failed_count', { count: failedScans.length }, `${failedScans.length} scans failed to sync. Check network.`));
    }
  };

  const handleOnline = () => {
    syncStatus.value = 'online';
    syncOfflineScans();
  };

  const handleOffline = () => {
    syncStatus.value = 'offline';
  };

  const initListeners = () => {
    initSocket();
    startColorCycle();
    setTimeout(() => startCamera(), 300);

    // Offline handlers
    loadOfflineScans();
    syncStatus.value = navigator.onLine ? 'online' : 'offline';
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    // Initial sync check
    if (navigator.onLine && offlineScans.value.length > 0) {
      setTimeout(() => syncOfflineScans(), 1000);
    }

    return () => {
      stopCamera();
      if (html5QrCode) { try { html5QrCode.clear(); } catch (_) {} }
      if (ceremonySocket) ceremonySocket.disconnect();
      if (colorTimer) clearInterval(colorTimer);
      window._ceremonySocket = null;
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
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
    initListeners,
    
    // Zoom and Torch controls
    torchSupported,
    isTorchOn,
    toggleTorch,
    zoomSupported,
    zoomMin,
    zoomMax,
    zoomValue,
    setZoom,

    // Offline state & methods
    offlineScans,
    syncStatus,
    syncOfflineScans
  };
}
