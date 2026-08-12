<template>
  <div 
    v-if="callState !== 'idle'" 
    class="fixed inset-0 z-[100] flex items-center justify-center bg-gray-900/90 backdrop-blur-md transition-all duration-300 animate-fadeIn"
  >
    <!-- Ringtones -->
    <audio v-if="callState === 'ringing_incoming'" src="https://www.soundjay.com/phone/sounds/telephone-ring-01a.mp3" autoplay loop class="hidden"></audio>
    <audio v-if="callState === 'ringing_outgoing'" src="https://www.soundjay.com/phone/sounds/telephone-ring-04.mp3" autoplay loop class="hidden"></audio>
    
    <!-- Hidden audio element for audio-only calls -->
    <audio ref="remoteAudioRef" autoplay playsinline class="hidden"></audio>

    <div class="relative w-full h-[100dvh] bg-gray-900 overflow-hidden flex flex-col">
      
      <!-- Outgoing/Incoming Ringing UI -->
      <div v-if="callState === 'ringing_outgoing' || callState === 'ringing_incoming'" class="flex-1 flex flex-col justify-between p-8 relative">
        
        <!-- Header -->
        <div class="text-center mt-12 z-10">
          <h2 class="text-white text-3xl font-bold tracking-tight mb-2">{{ getName() }}</h2>
          <p class="text-gray-400 text-sm font-medium">
            {{ callState === 'ringing_incoming' ? (isVideo ? 'Incoming video call' : 'Messenger audio call') : 'Calling...' }}
          </p>
        </div>

        <!-- Avatar Center -->
        <div class="flex-1 flex items-center justify-center relative z-10">
          <div class="relative">
            <!-- Pulsing rings -->
            <div class="absolute inset-0 rounded-full border border-white/20 animate-ping" style="animation-duration: 2s;"></div>
            <div class="absolute inset-[-20px] rounded-full border border-white/10 animate-ping" style="animation-duration: 2s; animation-delay: 0.5s;"></div>
            
            <div class="w-32 h-32 rounded-full overflow-hidden border border-white/10 shadow-[0_0_40px_rgba(255,255,255,0.1)] bg-gray-800 flex items-center justify-center relative z-20">
              <img v-if="getPhoto()" :src="getFileUrl(getPhoto())" class="w-full h-full object-cover" />
              <span v-else class="text-white text-4xl font-bold">{{ getName()?.charAt(0).toUpperCase() }}</span>
            </div>
          </div>
        </div>

        <!-- Actions -->
        <div class="flex items-center justify-center gap-16 mb-12 z-10">
          <!-- Reject / End -->
          <div class="flex flex-col items-center gap-3">
            <button 
              @click="callState === 'ringing_incoming' ? rejectCall() : hangUp()"
              class="w-16 h-16 rounded-full bg-red-500 hover:bg-red-600 text-white flex items-center justify-center shadow-lg shadow-red-500/20 transition-transform active:scale-95 border-none cursor-pointer"
            >
              <span class="material-symbols-outlined text-[28px] transform rotate-[135deg]">call</span>
            </button>
            <span class="text-white/70 text-xs font-semibold">{{ callState === 'ringing_incoming' ? 'Decline' : 'End' }}</span>
          </div>

          <!-- Accept (only for incoming) -->
          <div v-if="callState === 'ringing_incoming'" class="flex flex-col items-center gap-3">
            <button 
              @click="acceptCall"
              class="w-16 h-16 rounded-full bg-green-500 hover:bg-green-600 text-white flex items-center justify-center shadow-lg shadow-green-500/20 transition-transform active:scale-95 border-none cursor-pointer animate-bounce"
            >
              <span class="material-symbols-outlined text-[28px]">call</span>
            </button>
            <span class="text-white/70 text-xs font-semibold">Accept</span>
          </div>
        </div>

        <!-- Background blur effect -->
        <div class="absolute inset-0 z-0 opacity-30">
          <img v-if="getPhoto()" :src="getFileUrl(getPhoto())" class="w-full h-full object-cover blur-3xl scale-150" />
        </div>
        <div class="absolute inset-0 bg-gradient-to-b from-gray-900/60 via-gray-900/80 to-gray-900 z-0"></div>
      </div>

      <!-- Active Call UI -->
      <div v-if="callState === 'connected'" class="flex-1 flex flex-col relative bg-gray-900">
        <!-- Video Layer -->
        <div v-show="isVideo" class="absolute inset-0 bg-black">
          <video ref="remoteVideoRef" autoplay playsinline class="w-full h-full object-cover"></video>
          <!-- Draggable/Fixed PiP -->
          <div class="absolute top-6 right-4 w-28 h-40 rounded-2xl overflow-hidden shadow-2xl border border-white/20 z-20 bg-gray-800">
            <video ref="localVideoRef" autoplay playsinline muted class="w-full h-full object-cover"></video>
          </div>
        </div>

        <!-- Audio Call Avatar Layer -->
        <div v-show="!isVideo" class="absolute inset-0 flex flex-col items-center justify-center z-10">
          <div class="w-36 h-36 rounded-full overflow-hidden shadow-2xl bg-gray-800 flex items-center justify-center mb-8 border-4 border-white/10">
            <img v-if="peerPhoto" :src="getFileUrl(peerPhoto)" class="w-full h-full object-cover" />
            <span v-else class="text-white text-5xl font-bold">{{ peerName?.charAt(0).toUpperCase() }}</span>
          </div>
          <h2 class="text-white text-3xl font-bold mb-2">{{ peerName }}</h2>
          <p class="text-green-400 font-medium tracking-widest text-sm">{{ callTimer }}</p>
        </div>

        <!-- Background blur effect for Audio Call -->
        <div v-show="!isVideo" class="absolute inset-0 z-0 opacity-20">
          <img v-if="peerPhoto" :src="getFileUrl(peerPhoto)" class="w-full h-full object-cover blur-3xl scale-150" />
        </div>

        <!-- Video Upgrade Prompt -->
        <div v-if="upgradePrompt" class="absolute inset-0 bg-gray-900/80 z-50 flex items-center justify-center p-6 backdrop-blur-sm">
          <div class="bg-gray-800 border border-gray-700 rounded-2xl p-6 text-center shadow-2xl max-w-sm w-full animate-scaleUp">
            <div class="w-16 h-16 bg-blue-500/20 rounded-full flex items-center justify-center mx-auto mb-4 text-blue-400">
              <span class="material-symbols-outlined text-3xl">videocam</span>
            </div>
            <h3 class="text-white text-xl font-bold mb-2">Video Call Request</h3>
            <p class="text-gray-400 text-sm mb-6">{{ peerName }} wants to switch to a video call.</p>
            <div class="flex gap-3">
              <button @click="declineUpgrade" class="flex-1 py-3 px-4 rounded-xl font-bold text-sm bg-gray-700 text-white hover:bg-gray-600 transition-colors border-none cursor-pointer">Decline</button>
              <button @click="acceptUpgrade" class="flex-1 py-3 px-4 rounded-xl font-bold text-sm bg-blue-500 text-white hover:bg-blue-600 transition-colors border-none cursor-pointer">Accept</button>
            </div>
          </div>
        </div>

        <!-- Controls Layer (Overlay at bottom) -->
        <div class="absolute bottom-0 left-0 right-0 p-8 flex items-end justify-center gap-6 bg-gradient-to-t from-gray-900/90 to-transparent pt-32 z-30">
          
          <button v-if="isVideo" @click="toggleCamera" class="w-14 h-14 rounded-full flex items-center justify-center cursor-pointer border-none transition-colors backdrop-blur-md bg-white/10 hover:bg-white/20 text-white">
            <span class="material-symbols-outlined text-[24px]">{{ isCameraOff ? 'videocam_off' : 'videocam' }}</span>
          </button>
          
          <button v-else @click="requestVideoUpgrade" :disabled="upgradeRequested" class="w-14 h-14 rounded-full flex items-center justify-center cursor-pointer border-none transition-colors backdrop-blur-md bg-white/10 hover:bg-white/20 text-white disabled:opacity-50 relative group" title="Switch to Video Call">
            <span class="material-symbols-outlined text-[24px]">videocam</span>
            <div v-if="upgradeRequested" class="absolute -top-10 whitespace-nowrap bg-gray-800 text-xs px-2 py-1 rounded text-white font-medium opacity-0 group-hover:opacity-100 transition-opacity">Requesting...</div>
          </button>

          <button @click="toggleMute" :class="['w-14 h-14 rounded-full flex items-center justify-center cursor-pointer border-none transition-colors backdrop-blur-md', isMuted ? 'bg-white text-gray-900' : 'bg-white/10 hover:bg-white/20 text-white']">
            <span class="material-symbols-outlined text-[24px]">{{ isMuted ? 'mic_off' : 'mic' }}</span>
          </button>

          <button @click="hangUp" class="w-16 h-16 rounded-full bg-red-500 hover:bg-red-600 text-white flex items-center justify-center cursor-pointer border-none transition-transform active:scale-95 shadow-lg shadow-red-500/20">
            <span class="material-symbols-outlined text-[32px] transform rotate-[135deg]">call</span>
          </button>
        </div>
      </div>

    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted, watch } from 'vue';
import { useAuthStore } from '@/stores/auth';
import { getFileUrl } from '@/services/api';
import socketService from '@/services/socketService';
import { useI18n } from 'vue-i18n';
import Swal from 'sweetalert2';

const { t } = useI18n();
const authStore = useAuthStore();

// WebRTC calling state
const callState = ref('idle'); // idle, ringing_outgoing, ringing_incoming, connected
const isVideo = ref(false);
const isMuted = ref(false);
const isCameraOff = ref(false);
const isInitiator = ref(false);

// Video Upgrade State
const upgradeRequested = ref(false);
const upgradePrompt = ref(false);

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

const getPhoto = () => callState.value === 'ringing_incoming' ? callerPhoto.value : targetUserPhoto.value;
const getName = () => callState.value === 'ringing_incoming' ? callerName.value : targetUserName.value;

// DOM refs
const localVideoRef = ref(null);
const remoteVideoRef = ref(null);
const remoteAudioRef = ref(null);

// Stream refs for reactive binding (prevents Vue DOM rendering race conditions)
const remoteStream = ref(null);
const localStreamRef = ref(null);

// Symmetrical Stream Binder
watch([remoteStream, remoteVideoRef, remoteAudioRef, isVideo], () => {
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

watch([localStreamRef, localVideoRef, isVideo], () => {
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

  // Renegotiation listeners
  socketService.on('call:upgrade_request', onUpgradeRequest);
  socketService.on('call:upgrade_response', onUpgradeResponse);
  socketService.on('call:renegotiate_offer', onRenegotiateOffer);
  socketService.on('call:renegotiate_answer', onRenegotiateAnswer);
});

onUnmounted(() => {
  window.removeEventListener('initiate-call', handleCallInitiation);
  socketService.off('call:incoming', onCallIncoming);
  socketService.off('call:answered', onCallAnswered);
  socketService.off('call:ice_candidate', onIceCandidateReceived);
  socketService.off('call:ended', onCallEnded);

  socketService.off('call:upgrade_request', onUpgradeRequest);
  socketService.off('call:upgrade_response', onUpgradeResponse);
  socketService.off('call:renegotiate_offer', onRenegotiateOffer);
  socketService.off('call:renegotiate_answer', onRenegotiateAnswer);
  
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
    console.log('[WebRTC] Remote track received:', event.streams[0], event.track.kind);
    // Create a new MediaStream to trigger Vue reactivity
    remoteStream.value = new MediaStream(event.streams[0].getTracks());
    
    if (event.track.kind === 'video') {
      isVideo.value = true;
    }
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
    Swal.fire({ icon: 'error', title: t('common.error'), text: t('call.no_media_access', 'Could not access microphone/camera.') });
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

  // Fix for iOS Safari: Call play() synchronously inside the click handler to unlock media
  if (isVideo.value) {
    if (remoteVideoRef.value) {
      remoteVideoRef.value.play().catch(e => console.log('Safari unlock video:', e));
    }
  } else {
    if (remoteAudioRef.value) {
      remoteAudioRef.value.play().catch(e => console.log('Safari unlock audio:', e));
    }
  }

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
// Renegotiation (Upgrade to Video)
const requestVideoUpgrade = () => {
  upgradeRequested.value = true;
  socketService.emit('call:upgrade_request', { targetUserId: peerId.value });
};

const onUpgradeRequest = (data) => {
  upgradePrompt.value = true;
};

const acceptUpgrade = async () => {
  upgradePrompt.value = false;
  socketService.emit('call:upgrade_response', { targetUserId: peerId.value, accepted: true });
  await enableVideoTrack();
};

const declineUpgrade = () => {
  upgradePrompt.value = false;
  socketService.emit('call:upgrade_response', { targetUserId: peerId.value, accepted: false });
};

const onUpgradeResponse = async (data) => {
  upgradeRequested.value = false;
  if (!data.accepted) {
    Swal.fire({ icon: 'info', title: t('common.info'), text: t('call.user_declined', 'User declined video request') });
    return;
  }
  await enableVideoTrack();
  // Initiator creates the new offer
  const offer = await peerConnection.createOffer();
  await peerConnection.setLocalDescription(offer);
  socketService.emit('call:renegotiate_offer', { targetUserId: peerId.value, offer });
};

const enableVideoTrack = async () => {
  isVideo.value = true;
  isCameraOff.value = false;
  try {
    const stream = await navigator.mediaDevices.getUserMedia({ video: true });
    const videoTrack = stream.getVideoTracks()[0];
    localStream.addTrack(videoTrack);
    
    // Trigger Vue reactivity for the new track
    localStreamRef.value = new MediaStream(localStream.getTracks());
    
    // Add track to peer connection
    const senders = peerConnection.getSenders();
    const videoSender = senders.find(s => s.track && s.track.kind === 'video');
    if (videoSender) {
      videoSender.replaceTrack(videoTrack);
    } else {
      peerConnection.addTrack(videoTrack, localStream);
    }
  } catch (err) {
    console.error('Failed to get video track for upgrade', err);
    isVideo.value = false;
  }
};

const onRenegotiateOffer = async (data) => {
  if (peerConnection) {
    await peerConnection.setRemoteDescription(new RTCSessionDescription(data.offer));
    const answer = await peerConnection.createAnswer();
    await peerConnection.setLocalDescription(answer);
    socketService.emit('call:renegotiate_answer', { targetUserId: peerId.value, answer });
  }
};

const onRenegotiateAnswer = async (data) => {
  if (peerConnection) {
    await peerConnection.setRemoteDescription(new RTCSessionDescription(data.answer));
  }
};
// Cleanup state
const cleanupCall = () => {
  // Emit call history event before resetting state
  if (peerId.value) {
    window.dispatchEvent(new CustomEvent('call-ended', { 
      detail: { 
        targetUserId: peerId.value, 
        isVideo: isVideo.value, 
        duration: callDuration || 0, 
        caller: isInitiator.value 
      } 
    }));
  }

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
