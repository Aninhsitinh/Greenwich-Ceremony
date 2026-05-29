<template>
  <div 
    v-if="callState !== 'idle'" 
    class="fixed bottom-6 right-6 z-50 w-80 md:w-96 bg-white dark:bg-gray-800 rounded-3xl shadow-2xl border border-gray-100 dark:border-gray-700 overflow-hidden flex flex-col transition-all duration-300 animate-scaleUp"
  >
    <!-- Hidden audio element for audio-only calls -->
    <audio ref="remoteAudioRef" autoplay class="hidden"></audio>

    <!-- Outgoing Call View -->
    <div v-if="callState === 'ringing_outgoing'" class="p-6 flex flex-col items-center justify-center text-center space-y-4">
      <div class="relative">
        <div class="w-20 h-20 rounded-full bg-primary/10 flex items-center justify-center text-primary font-bold text-xl overflow-hidden ring-4 ring-primary/20 animate-pulse">
          <img v-if="targetUserPhoto" :src="getFileUrl(targetUserPhoto)" alt="Avatar" class="w-full h-full object-cover" />
          <span v-else>{{ targetUserName?.charAt(0).toUpperCase() }}</span>
        </div>
      </div>
      <div>
        <h4 class="font-extrabold text-gray-900 dark:text-white text-base">{{ targetUserName }}</h4>
        <p class="text-xs text-gray-400 mt-1">{{ isVideo ? 'Calling with Video...' : 'Calling with Audio...' }}</p>
      </div>
      <div class="flex gap-4 pt-2">
        <button 
          @click="hangUp"
          class="w-12 h-12 rounded-full bg-red-500 hover:bg-red-600 text-white flex items-center justify-center cursor-pointer border-none transition-colors"
        >
          <span class="material-symbols-outlined text-[22px]">call_end</span>
        </button>
      </div>
    </div>

    <!-- Incoming Call View -->
    <div v-if="callState === 'ringing_incoming'" class="p-6 flex flex-col items-center justify-center text-center space-y-4">
      <div class="relative">
        <div class="w-20 h-20 rounded-full bg-primary/10 flex items-center justify-center text-primary font-bold text-xl overflow-hidden ring-4 ring-primary/20 animate-bounce">
          <img v-if="callerPhoto" :src="getFileUrl(callerPhoto)" alt="Avatar" class="w-full h-full object-cover" />
          <span v-else>{{ callerName?.charAt(0).toUpperCase() }}</span>
        </div>
      </div>
      <div>
        <h4 class="font-extrabold text-gray-900 dark:text-white text-base">{{ callerName }}</h4>
        <p class="text-xs text-gray-400 mt-1">{{ isVideo ? 'Incoming Video Call...' : 'Incoming Audio Call...' }}</p>
      </div>
      <div class="flex gap-4 pt-2">
        <button 
          @click="rejectCall"
          class="w-12 h-12 rounded-full bg-red-500 hover:bg-red-600 text-white flex items-center justify-center cursor-pointer border-none transition-colors"
        >
          <span class="material-symbols-outlined text-[22px]">call_end</span>
        </button>
        <button 
          @click="acceptCall"
          class="w-12 h-12 rounded-full bg-green-500 hover:bg-green-600 text-white flex items-center justify-center cursor-pointer border-none transition-colors"
        >
          <span class="material-symbols-outlined text-[22px]">call</span>
        </button>
      </div>
    </div>

    <!-- Active Call View -->
    <div v-if="callState === 'connected'" class="relative">
      <!-- Hidden Audio Element for Audio-only calls -->
      <audio ref="remoteAudioRef" autoplay playsinline class="hidden"></audio>

      <!-- Video Streams Container -->
      <div v-show="isVideo" class="relative w-full h-64 bg-black overflow-hidden">
        <!-- Remote Video -->
        <video 
          ref="remoteVideoRef" 
          autoplay 
          playsinline 
          class="w-full h-full object-cover"
        ></video>
        
        <!-- Local Video (Picture in Picture) -->
        <video 
          ref="localVideoRef" 
          autoplay 
          playsinline 
          muted
          class="absolute bottom-3 right-3 w-24 h-32 object-cover rounded-xl border border-white/20 shadow-md bg-gray-900"
        ></video>
      </div>

      <!-- Non-Video Card Center Info -->
      <div v-show="!isVideo" class="p-6 flex flex-col items-center justify-center text-center space-y-3">
        <div class="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center text-primary font-bold text-lg overflow-hidden">
          <img v-if="peerPhoto" :src="getFileUrl(peerPhoto)" alt="Avatar" class="w-full h-full object-cover" />
          <span v-else>{{ peerName?.charAt(0).toUpperCase() }}</span>
        </div>
        <h4 class="font-extrabold text-gray-900 dark:text-white text-sm">{{ peerName }}</h4>
        <p class="text-xs text-green-500 font-medium flex items-center gap-1">
          <span class="w-1.5 h-1.5 rounded-full bg-green-500 animate-ping"></span>
          {{ callTimer }}
        </p>
      </div>

      <!-- Controls Overlay -->
      <div class="px-6 py-4 bg-gray-50 dark:bg-gray-900/50 flex items-center justify-around border-t border-gray-100 dark:border-gray-700/50">
        <!-- Mute Audio -->
        <button 
          @click="toggleMute"
          :class="[
            'w-10 h-10 rounded-full flex items-center justify-center cursor-pointer border-none transition-colors',
            isMuted ? 'bg-red-100 dark:bg-red-950/40 text-red-500' : 'bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-300'
          ]"
        >
          <span class="material-symbols-outlined text-[20px]">{{ isMuted ? 'mic_off' : 'mic' }}</span>
        </button>

        <!-- End Call -->
        <button 
          @click="hangUp"
          class="w-12 h-12 rounded-full bg-red-500 hover:bg-red-600 text-white flex items-center justify-center cursor-pointer border-none transition-all scale-105 active:scale-95"
        >
          <span class="material-symbols-outlined text-[22px]">call_end</span>
        </button>

        <!-- Toggle Video -->
        <button 
          @click="toggleCamera"
          :disabled="!isVideo"
          :class="[
            'w-10 h-10 rounded-full flex items-center justify-center cursor-pointer border-none transition-colors disabled:opacity-30 disabled:cursor-not-allowed',
            isCameraOff ? 'bg-red-100 dark:bg-red-950/40 text-red-500' : 'bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-300'
          ]"
        >
          <span class="material-symbols-outlined text-[20px]">{{ isCameraOff ? 'videocam_off' : 'videocam' }}</span>
        </button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted, watch } from 'vue';
import { useAuthStore } from '@/stores/auth';
import { getFileUrl } from '@/services/api';
import socketService from '@/services/socketService';

const authStore = useAuthStore();

// WebRTC calling state
const callState = ref('idle'); // idle, ringing_outgoing, ringing_incoming, connected
const isVideo = ref(false);
const isMuted = ref(false);
const isCameraOff = ref(false);
const isInitiator = ref(false);

// Partner info
const targetUserId = ref('');
const targetUserName = ref('');
const targetUserPhoto = ref('');

const callerId = ref('');
const callerName = ref('');
const callerPhoto = ref('');

const peerId = computed(() => isInitiator.value ? targetUserId.value : callerId.value);
const peerName = computed(() => isInitiator.value ? targetUserName.value : callerName.value);
const peerPhoto = computed(() => isInitiator.value ? targetUserPhoto.value : callerPhoto.value);

// DOM refs
const localVideoRef = ref(null);
const remoteVideoRef = ref(null);
const remoteAudioRef = ref(null);

// Stream refs for reactive binding (prevents Vue DOM rendering race conditions)
const remoteStream = ref(null);
const localStreamRef = ref(null);

// Symmetrical Stream Binder
watch([remoteStream, remoteVideoRef, remoteAudioRef], () => {
  if (remoteStream.value) {
    if (isVideo.value) {
      if (remoteVideoRef.value && remoteVideoRef.value.srcObject !== remoteStream.value) {
        console.log('[WebRTC] Symmetrically binding remote video stream');
        remoteVideoRef.value.srcObject = remoteStream.value;
        remoteVideoRef.value.play().catch(e => console.warn('[WebRTC] Auto-play prevented for video:', e));
      }
    } else {
      if (remoteAudioRef.value && remoteAudioRef.value.srcObject !== remoteStream.value) {
        console.log('[WebRTC] Symmetrically binding remote audio stream');
        remoteAudioRef.value.srcObject = remoteStream.value;
        remoteAudioRef.value.play().catch(e => console.warn('[WebRTC] Auto-play prevented for audio:', e));
      }
    }
  }
}, { immediate: true });

watch([localStreamRef, localVideoRef], () => {
  if (localStreamRef.value && isVideo.value) {
    if (localVideoRef.value && localVideoRef.value.srcObject !== localStreamRef.value) {
      console.log('[WebRTC] Symmetrically binding local video stream');
      localVideoRef.value.srcObject = localStreamRef.value;
      localVideoRef.value.play().catch(e => console.warn('[WebRTC] Auto-play prevented for local video:', e));
    }
  }
}, { immediate: true });

// WebRTC Peer connections
let localStream = null;
let peerConnection = null;
let callTimeInterval = null;
const callTimer = ref('00:00');
let callDuration = 0;
let iceCandidatesQueue = [];

// STUN and TURN configurations for reliable NAT traversal
const rtcConfig = {
  iceServers: [
    { urls: 'stun:stun.l.google.com:19302' },
    { urls: 'stun:stun1.l.google.com:19302' },
    { urls: 'turn:openrelay.metered.ca:80', username: 'openrelayproject', credential: 'openrelayproject' },
    { urls: 'turn:openrelay.metered.ca:443', username: 'openrelayproject', credential: 'openrelayproject' }
  ]
};

// Event handlers
onMounted(() => {
  // Listen for global custom events to initiate call
  window.addEventListener('initiate-call', handleCallInitiation);
  
  // Sockets signaling listeners
  socketService.on('call:incoming', onCallIncoming);
  socketService.on('call:answered', onCallAnswered);
  socketService.on('call:ice_candidate', onIceCandidateReceived);
  socketService.on('call:ended', onCallEnded);
});

onUnmounted(() => {
  window.removeEventListener('initiate-call', handleCallInitiation);
  socketService.off('call:incoming', onCallIncoming);
  socketService.off('call:answered', onCallAnswered);
  socketService.off('call:ice_candidate', onIceCandidateReceived);
  socketService.off('call:ended', onCallEnded);
  cleanupCall();
});

// Helper to create PeerConnection and register handlers early (best practice)
const createPeerConnection = (targetId) => {
  const pc = new RTCPeerConnection(rtcConfig);
  
  // Candidate exchange
  pc.onicecandidate = (e) => {
    if (e.candidate) {
      socketService.emit('call:ice_candidate', {
        targetUserId: targetId,
        candidate: e.candidate
      });
    }
  };

  // Track receiver
  pc.ontrack = (event) => {
    console.log('[WebRTC] Remote track received:', event.streams[0]);
    remoteStream.value = event.streams[0];
  };

  // Connection state logger
  pc.onconnectionstatechange = () => {
    console.log('[WebRTC] Connection state change:', pc.connectionState);
    if (pc.connectionState === 'disconnected' || pc.connectionState === 'failed') {
      cleanupCall();
    }
  };

  pc.oniceconnectionstatechange = () => {
    console.log('[WebRTC] ICE Connection state:', pc.iceConnectionState);
    if (pc.iceConnectionState === 'disconnected' || pc.iceConnectionState === 'failed') {
      console.warn('[WebRTC] ICE connection failed/disconnected. Hanging up.');
      cleanupCall();
    }
  };

  return pc;
};

// Helper to process queued early ICE candidates
const processIceQueue = async () => {
  if (!peerConnection) return;
  console.log(`[WebRTC] Processing ${iceCandidatesQueue.length} queued ICE candidates`);
  for (const candidate of iceCandidatesQueue) {
    try {
      await peerConnection.addIceCandidate(new RTCIceCandidate(candidate));
    } catch (e) {
      console.error('[WebRTC] Error adding queued ICE candidate:', e);
    }
  }
  iceCandidatesQueue = [];
};

// Call initiation handler (Initiator)
const handleCallInitiation = async (event) => {
  const detail = event.detail;
  targetUserId.value = detail.targetUserId;
  targetUserName.value = detail.targetUserName;
  targetUserPhoto.value = detail.targetUserPhoto;
  isVideo.value = !!detail.isVideo;
  
  callState.value = 'ringing_outgoing';
  isInitiator.value = true;
  isMuted.value = false;
  isCameraOff.value = false;
  iceCandidatesQueue = [];

  try {
    // 1. Access microphone and/or camera
    localStream = await navigator.mediaDevices.getUserMedia({
      audio: true,
      video: isVideo.value
    });
    localStreamRef.value = localStream;

    // Bind local video immediately if video call
    if (isVideo.value) {
      setTimeout(() => {
        if (localVideoRef.value) {
          localVideoRef.value.srcObject = localStream;
        }
      }, 100);
    }

    // 2. Initialize peer connection with all handlers already registered!
    peerConnection = createPeerConnection(targetUserId.value);
    
    // 3. Add local tracks
    localStream.getTracks().forEach(track => {
      peerConnection.addTrack(track, localStream);
    });

    // 4. Create SDP Offer
    const offer = await peerConnection.createOffer();
    await peerConnection.setLocalDescription(offer);

    // 5. Emit call initiate
    socketService.emit('call:initiate', {
      targetUserId: targetUserId.value,
      callerName: authStore.user.fullName,
      callerPhoto: authStore.user.profilePhoto,
      offer: offer,
      isVideo: isVideo.value
    });

  } catch (err) {
    console.error('Failed to initiate media call:', err);
    alert('Could not access microphone/camera.');
    cleanupCall();
  }
};

// Incoming call
const onCallIncoming = (data) => {
  if (callState.value !== 'idle') {
    // Send busy signal (simulate by ending call)
    socketService.emit('call:end', { targetUserId: data.callerId });
    return;
  }

  callerId.value = data.callerId;
  callerName.value = data.callerName;
  callerPhoto.value = data.callerPhoto;
  isVideo.value = !!data.isVideo;
  callState.value = 'ringing_incoming';
  isInitiator.value = false;
  iceCandidatesQueue = [];
  
  // Store incoming offer description
  window.__incomingCallOffer = data.offer;
};

// Target accepts call (Receiver)
const acceptCall = async () => {
  callState.value = 'connected';
  const offer = window.__incomingCallOffer;

  try {
    // 1. Get local stream
    localStream = await navigator.mediaDevices.getUserMedia({
      audio: true,
      video: isVideo.value
    });
    localStreamRef.value = localStream;

    // Bind local video immediately if video call
    if (isVideo.value) {
      setTimeout(() => {
        if (localVideoRef.value) {
          localVideoRef.value.srcObject = localStream;
        }
      }, 100);
    }

    // 2. Create peer connection with handlers already registered!
    peerConnection = createPeerConnection(callerId.value);

    // 3. Add local tracks
    localStream.getTracks().forEach(track => {
      peerConnection.addTrack(track, localStream);
    });

    // 4. Set remote description
    await peerConnection.setRemoteDescription(new RTCSessionDescription(offer));

    // 5. Drain the early ICE candidate queue
    await processIceQueue();

    // 6. Create SDP Answer
    const answer = await peerConnection.createAnswer();
    await peerConnection.setLocalDescription(answer);

    // 7. Send answer back
    socketService.emit('call:answer', {
      targetUserId: callerId.value,
      answer: answer
    });

    startCallTimer();

  } catch (err) {
    console.error('Failed to accept media call:', err);
    cleanupCall();
  }
};

// Caller receives answer (Initiator)
const onCallAnswered = async (data) => {
  if (callState.value !== 'ringing_outgoing') return;
  callState.value = 'connected';

  try {
    await peerConnection.setRemoteDescription(new RTCSessionDescription(data.answer));
    await processIceQueue();
    startCallTimer();
  } catch (err) {
    console.error('Error connecting call answered:', err);
    cleanupCall();
  }
};

// Handle ICE Candidates
const onIceCandidateReceived = async (data) => {
  if (!peerConnection) {
    if (callState.value !== 'idle') {
      console.log('[WebRTC] Queuing early ICE candidate (peerConnection not created yet)');
      iceCandidatesQueue.push(data.candidate);
    }
    return;
  }
  
  if (peerConnection.remoteDescription && peerConnection.remoteDescription.type) {
    try {
      await peerConnection.addIceCandidate(new RTCIceCandidate(data.candidate));
    } catch (err) {
      console.error('[WebRTC] Error adding ICE candidate directly:', err);
    }
  } else {
    console.log('[WebRTC] Queuing early ICE candidate');
    iceCandidatesQueue.push(data.candidate);
  }
};

// Reject incoming call
const rejectCall = () => {
  socketService.emit('call:end', { targetUserId: peerId.value });
  cleanupCall();
};

// Hang up active call
const hangUp = () => {
  socketService.emit('call:end', { targetUserId: peerId.value });
  cleanupCall();
};

const onCallEnded = () => {
  cleanupCall();
};

// Call Timer
const startCallTimer = () => {
  callDuration = 0;
  callTimer.value = '00:00';
  if (callTimeInterval) clearInterval(callTimeInterval);

  callTimeInterval = setInterval(() => {
    callDuration++;
    const minutes = Math.floor(callDuration / 60).toString().padStart(2, '0');
    const seconds = (callDuration % 60).toString().padStart(2, '0');
    callTimer.value = `${minutes}:${seconds}`;
  }, 1000);
};

// Audio / Video control toggles
const toggleMute = () => {
  if (localStream) {
    const audioTrack = localStream.getAudioTracks()[0];
    if (audioTrack) {
      audioTrack.enabled = !audioTrack.enabled;
      isMuted.value = !audioTrack.enabled;
    }
  }
};

const toggleCamera = () => {
  if (localStream && isVideo.value) {
    const videoTrack = localStream.getVideoTracks()[0];
    if (videoTrack) {
      videoTrack.enabled = !videoTrack.enabled;
      isCameraOff.value = !videoTrack.enabled;
    }
  }
};

// Cleanup state
const cleanupCall = () => {
  callState.value = 'idle';
  callTimer.value = '00:00';
  isInitiator.value = false;
  
  if (callTimeInterval) {
    clearInterval(callTimeInterval);
    callTimeInterval = null;
  }
  
  if (localStream) {
    localStream.getTracks().forEach(track => track.stop());
    localStream = null;
  }
  
  if (peerConnection) {
    peerConnection.close();
    peerConnection = null;
  }
  
  iceCandidatesQueue = [];
  localStreamRef.value = null;
  remoteStream.value = null;
  window.__incomingCallOffer = null;
};
</script>

<style scoped>
@keyframes scaleUp {
  from { transform: scale(0.92); opacity: 0; }
  to { transform: scale(1); opacity: 1; }
}
.animate-scaleUp {
  animation: scaleUp 0.25s cubic-bezier(0.34, 1.56, 0.64, 1) forwards;
}
.animate-bounce {
  animation: bounce 1.5s infinite;
}
@keyframes bounce {
  0%, 100% { transform: translateY(0); }
  50% { transform: translateY(-8px); }
}
</style>
