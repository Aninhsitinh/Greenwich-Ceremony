<template>
  <div class="h-screen w-screen bg-slate-950 overflow-hidden relative flex flex-col items-center justify-center font-sans text-white">
    
    <!-- Dynamic Ambient Background -->
    <div class="absolute inset-0 z-0 overflow-hidden pointer-events-none">
      <!-- Blue Orb -->
      <div class="absolute top-[-10%] left-[-10%] w-[800px] h-[800px] bg-blue-600/20 rounded-full blur-[120px] mix-blend-screen animate-pulse-slow"></div>
      <!-- Orange Orb -->
      <div class="absolute bottom-[-10%] right-[-10%] w-[800px] h-[800px] bg-orange-500/20 rounded-full blur-[120px] mix-blend-screen animate-pulse-slow" style="animation-delay: 3s;"></div>
    </div>

    <!-- Header Logo -->
    <div class="absolute top-12 left-0 right-0 flex justify-center z-20">
      <div class="flex flex-col items-center">
        <h1 class="text-3xl font-light tracking-[0.4em] text-orange-400 uppercase drop-shadow-lg">Greenwich</h1>
        <h2 class="text-xl font-thin tracking-[0.3em] text-blue-200 uppercase mt-2">Graduation Ceremony</h2>
      </div>
    </div>

    <!-- Content Area -->
    <div class="z-10 w-full max-w-6xl px-8 flex items-center justify-center min-h-[600px]">
      
      <Transition name="stage-transition" mode="out-in">
        <!-- Student Info Card -->
        <div v-if="currentStudent" :key="currentStudent.queueId" class="w-full flex flex-col items-center text-center">
          
          <!-- Profile Photo with Glowing Ring -->
          <div class="mb-12 relative group">
            <!-- Glowing background effect -->
            <div class="absolute -inset-2 bg-gradient-to-r from-blue-500 to-orange-500 rounded-full blur-md opacity-80 animate-spin-slow"></div>
            
            <div class="relative w-64 h-64 md:w-80 md:h-80 rounded-full p-2 bg-slate-900 shadow-2xl ring-2 ring-slate-800">
              <img 
                :src="getProfilePicture(currentStudent.profilePhoto, currentStudent.studentName || currentStudent.fullName)" 
                @error="handleImageError"
                class="w-full h-full object-cover rounded-full border-4 border-slate-950 relative z-10"
                alt="Graduate Profile"
              />
            </div>
          </div>

          <!-- Student Details -->
          <h2 class="text-6xl md:text-8xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-white via-blue-100 to-white mb-8 tracking-tight drop-shadow-2xl uppercase leading-tight">
            {{ currentStudent.studentName || currentStudent.fullName }}
          </h2>
          
          <div class="flex flex-col md:flex-row items-center justify-center gap-6 mt-4">
            <div class="px-8 py-3 rounded-full border border-blue-500/40 bg-blue-500/10 backdrop-blur-md shadow-[0_0_15px_rgba(59,130,246,0.2)]">
              <span class="text-blue-300 text-2xl md:text-4xl font-light tracking-widest">
                {{ currentStudent.studentId }}
              </span>
            </div>
            <div class="hidden md:block w-3 h-3 rounded-full bg-orange-500 shadow-[0_0_15px_rgba(249,115,22,0.9)]"></div>
            <div class="px-8 py-3 rounded-full border border-orange-500/40 bg-orange-500/10 backdrop-blur-md shadow-[0_0_15px_rgba(249,115,22,0.2)]">
              <span class="text-orange-400 text-2xl md:text-4xl font-medium tracking-wide">
                {{ currentStudent.major }}
              </span>
            </div>
          </div>

        </div>
        
        <!-- Idle State -->
        <div v-else key="idle" class="flex flex-col items-center justify-center text-center">
          <div class="relative mb-8">
            <div class="absolute -inset-6 bg-blue-500/20 blur-2xl rounded-full"></div>
            <div class="material-symbols-outlined text-8xl text-blue-300 drop-shadow-[0_0_25px_rgba(59,130,246,0.6)]">school</div>
          </div>
          <p class="text-3xl md:text-4xl tracking-[0.4em] font-light text-blue-100 uppercase animate-pulse">Welcome to the Ceremony</p>
        </div>
      </Transition>

    </div>
    
    <!-- Footer Decorative Line -->
    <div class="absolute bottom-0 left-0 right-0 h-1.5 bg-gradient-to-r from-blue-600 via-orange-500 to-blue-600"></div>
  </div>
</template>

<script setup>
import { ref, onMounted, onUnmounted } from 'vue';
import { io } from 'socket.io-client';

const currentStudent = ref(null);
let socket = null;

const createAvatarUrl = (name) => {
  const n = name || 'Student';
  return `https://ui-avatars.com/api/?name=${encodeURIComponent(n)}&background=f3f4f6&color=374151&size=512&font-size=0.33`;
};

const getProfilePicture = (photo, name) => {
  if (!photo) return createAvatarUrl(name);
  if (photo.startsWith('http') || photo.startsWith('data:')) return photo;
  // Fallback for file paths
  return photo.startsWith('/') ? photo : `/${photo}`;
};

const handleImageError = (e) => {
  e.target.src = createAvatarUrl(currentStudent.value?.studentName || currentStudent.value?.fullName);
};

onMounted(() => {
  let backendUrl = import.meta.env.VITE_API_URL || 'http://127.0.0.1:5000';
  if (backendUrl === '/api') backendUrl = 'http://127.0.0.1:5000';
  else backendUrl = backendUrl.replace('/api', '');

  socket = io(backendUrl, { transports: ['websocket', 'polling'] });

  socket.on('connect', () => {
    console.log('[LiveScreen] Connected to ceremony server');
    socket.emit('ceremony:join', { role: 'display', name: 'Public Screen' });
  });

  socket.on('ceremony:student_updated', (data) => {
    console.log('[LiveScreen] Student updated:', data);
    if (data.status === 'on_stage') {
      currentStudent.value = data;
    } else if (data.status === 'completed' || data.status === 'waiting' || data.status === 'ready') {
      if (currentStudent.value && currentStudent.value.queueId === data.queueId) {
        currentStudent.value = null;
      } else if (!currentStudent.value && data.status === 'completed') {
        currentStudent.value = null;
      }
    }
  });
});

onUnmounted(() => {
  if (socket) {
    socket.disconnect();
  }
});
</script>

<style scoped>
@import url('https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&display=swap');

.font-sans {
  font-family: 'Inter', system-ui, -apple-system, sans-serif;
}

/* Custom Animations */
@keyframes pulse-slow {
  0%, 100% { opacity: 0.3; transform: scale(1); }
  50% { opacity: 0.6; transform: scale(1.1); }
}
.animate-pulse-slow {
  animation: pulse-slow 8s ease-in-out infinite;
}

@keyframes spin-slow {
  from { transform: rotate(0deg); }
  to { transform: rotate(360deg); }
}
.animate-spin-slow {
  animation: spin-slow 10s linear infinite;
}

/* Stage Transition (Cinematic Fade & Scale) */
.stage-transition-enter-active,
.stage-transition-leave-active {
  transition: all 1s cubic-bezier(0.25, 1, 0.5, 1);
}

.stage-transition-enter-from {
  opacity: 0;
  transform: scale(0.9) translateY(40px);
  filter: blur(12px);
}

.stage-transition-leave-to {
  opacity: 0;
  transform: scale(1.1) translateY(-40px);
  filter: blur(12px);
}
</style>
