<template>
  <div class="h-screen w-screen bg-primary-dark overflow-hidden relative flex flex-col items-center justify-center font-sans text-white">
    
    <!-- UoG Confetti Canvas (60FPS Light-weight Animation) -->
    <canvas ref="confettiCanvas" class="absolute inset-0 z-10 pointer-events-none opacity-80"></canvas>

    <!-- Royal UoG Border -->
    <div class="absolute inset-6 border-[3px] border-double border-primary/40 rounded-3xl pointer-events-none z-30 shadow-[inset_0_0_20px_rgba(0,94,184,0.15)]">
      <div class="absolute inset-[-1.5px] border border-primary/20 rounded-3xl"></div>
      
      <!-- Corners decoration -->
      <div class="absolute -top-1 -left-1 w-6 h-6 border-t-4 border-l-4 border-accent-turquoise rounded-tl-lg"></div>
      <div class="absolute -top-1 -right-1 w-6 h-6 border-t-4 border-r-4 border-accent-turquoise rounded-tr-lg"></div>
      <div class="absolute -bottom-1 -left-1 w-6 h-6 border-b-4 border-l-4 border-accent-turquoise rounded-bl-lg"></div>
      <div class="absolute -bottom-1 -right-1 w-6 h-6 border-b-4 border-r-4 border-accent-turquoise rounded-br-lg"></div>
      
      <!-- Moving light sweep effect -->
      <div class="absolute top-0 left-0 w-32 h-[3px] bg-gradient-to-r from-transparent via-primary-light to-transparent animate-light-sweep-horizontal"></div>
      <div class="absolute bottom-0 right-0 w-32 h-[3px] bg-gradient-to-r from-transparent via-primary-light to-transparent animate-light-sweep-horizontal-reverse"></div>
    </div>

    <!-- Dynamic Ambient Background Orbs -->
    <div class="absolute inset-0 z-0 overflow-hidden pointer-events-none">
      <div class="absolute top-[-20%] left-[-20%] w-[1000px] h-[1000px] bg-primary/20 rounded-full blur-[140px] mix-blend-screen animate-pulse-slow"></div>
      <div class="absolute bottom-[-20%] right-[-20%] w-[1000px] h-[1000px] bg-accent-turquoise/15 rounded-full blur-[140px] mix-blend-screen animate-pulse-slow" style="animation-delay: 4s;"></div>
    </div>

    <!-- Header Logo -->
    <div class="absolute top-12 left-0 right-0 flex justify-center z-20">
      <div class="flex items-center gap-6">
        <img src="@/assets/images/logo Greenwich Dark.webp" alt="Greenwich Logo" class="h-16 md:h-20 drop-shadow-[0_0_20px_rgba(255,255,255,0.4)] animate-pulse-slow" />
        <div class="flex flex-col items-start border-l border-white/20 pl-6">
          <h1 class="text-3xl md:text-4xl font-extralight tracking-[0.4em] text-white uppercase drop-shadow-[0_2px_10px_rgba(255,255,255,0.3)]">Greenwich</h1>
          <h2 class="text-base md:text-lg font-light tracking-[0.3em] text-primary-light uppercase mt-2">Graduation Ceremony</h2>
        </div>
      </div>
    </div>

    <!-- Content Area -->
    <div class="z-20 w-full max-w-6xl px-8 flex items-center justify-center min-h-[600px]">
      
      <Transition name="stage-transition" mode="out-in">
        <!-- Student Info Card -->
        <div v-if="currentStudent" :key="currentStudent.queueId" class="w-full flex flex-col items-center text-center">
          
          <!-- Profile Photo with Glowing Ring -->
          <div class="mb-12 relative">
            <!-- Glowing gradient background ring -->
            <div class="absolute -inset-3 bg-gradient-to-tr from-primary via-primary-light to-accent-turquoise rounded-full blur-lg opacity-85 animate-spin-slow"></div>
            
            <div class="relative w-64 h-64 md:w-80 md:h-80 rounded-full p-2.5 bg-primary-dark shadow-[0_0_50px_rgba(0,3,61,0.8)] ring-1 ring-white/20">
              <img 
                :src="getProfilePicture(currentStudent.profilePhoto, currentStudent.studentName || currentStudent.fullName)" 
                @error="handleImageError"
                class="w-full h-full object-cover rounded-full border-4 border-primary-dark relative z-10"
                alt="Graduate Profile"
              />
            </div>
          </div>

          <!-- Student Name (Cinematic Text Gradient & Reveal) -->
          <h2 class="text-4xl md:text-6xl font-black text-transparent bg-clip-text bg-gradient-to-b from-white via-blue-50 to-primary-light mb-8 tracking-tight drop-shadow-[0_10px_20px_rgba(0,0,0,0.5)] uppercase leading-tight cinematic-text">
            {{ currentStudent.studentName || currentStudent.fullName }}
          </h2>
          
          <!-- Class & Major Badge Capsule -->
          <div class="flex flex-col md:flex-row items-center justify-center gap-5 mt-2">
            <div class="px-5 py-2.5 rounded-2xl border border-primary/50 bg-primary/20 backdrop-blur-md shadow-[0_0_20px_rgba(0,94,184,0.15)]">
              <span class="text-primary-light text-lg md:text-xl font-mono tracking-widest">
                {{ currentStudent.studentId }}
              </span>
            </div>
            <div class="hidden md:block w-2.5 h-2.5 rounded-full bg-accent-turquoise shadow-[0_0_15px_rgba(58,221,194,0.8)] animate-pulse"></div>
            <div class="px-5 py-2.5 rounded-2xl border border-accent-turquoise/40 bg-accent-turquoise/15 backdrop-blur-md shadow-[0_0_20px_rgba(58,221,194,0.15)]">
              <span class="text-white text-lg md:text-xl font-medium tracking-wide">
                {{ currentStudent.major }}
              </span>
            </div>
          </div>

          <!-- Job Info Badge (if available) -->
          <div v-if="currentStudent.jobPosition || currentStudent.jobCompany" 
               class="mt-6 flex items-center justify-center animate-fade-in-up" style="animation-delay: 0.2s">
            <div class="flex items-center gap-3 px-5 py-2.5 rounded-full border border-white/10 bg-white/5 backdrop-blur-md shadow-lg shadow-black/20">
              <span class="material-symbols-outlined text-primary-light text-xl">work</span>
              <span v-if="currentStudent.jobPosition" class="text-white/90 text-base md:text-lg font-medium tracking-wide">
                {{ currentStudent.jobPosition }}
              </span>
              <span v-if="currentStudent.jobPosition && currentStudent.jobCompany" class="text-white/30 mx-1 text-lg">|</span>
              <span v-if="currentStudent.jobCompany" class="text-accent-turquoise text-base md:text-lg font-bold tracking-wide">
                {{ currentStudent.jobCompany }}
              </span>
            </div>
          </div>

        </div>
        
        <!-- Idle State -->
        <div v-else key="idle" class="flex flex-col items-center justify-center text-center">
          <div class="relative mb-10">
            <!-- Giant pulsing background glow -->
            <div class="absolute -inset-10 bg-primary/20 blur-3xl rounded-full animate-pulse-slow"></div>
            <div class="material-symbols-outlined text-9xl text-white drop-shadow-[0_0_35px_rgba(255,255,255,0.4)]">school</div>
          </div>
          <p class="text-3xl md:text-4xl tracking-[0.5em] font-light text-primary-light uppercase animate-pulse">Welcome to the Ceremony</p>
        </div>
      </Transition>

    </div>
    
    <!-- Next-up Ticker at bottom -->
    <div class="absolute bottom-12 left-0 right-0 z-20 bg-primary-dark/90 backdrop-blur-md py-3 border-y border-primary/30 overflow-hidden select-none">
      <div class="whitespace-nowrap inline-block animate-marquee text-primary-light font-mono tracking-[0.15em] text-xs uppercase">
        <span class="mx-8">🎓 Greenwich Graduation Ceremony Class of {{ new Date().getFullYear() }}</span>
        <span class="mx-8">•</span>
        <span class="mx-8">Celebrating Academic Excellence and Student Journeys</span>
        <span class="mx-8">•</span>
        <span v-if="liveTickerMsg" class="mx-8 text-primary-dark font-bold bg-accent-turquoise px-3 py-1 rounded border border-accent-turquoise/50 animate-pulse">✨ Presenting: {{ liveTickerMsg }} ✨</span>
        <span v-else class="mx-8">Honoring the Graduates of Greenwich Vietnam</span>
        <span class="mx-8">•</span>
        <span class="mx-8">Greenwich Graduation Ceremony Class of {{ new Date().getFullYear() }}</span>
        <span class="mx-8">•</span>
      </div>
    </div>

    <!-- Footer Decorative Line -->
    <div class="absolute bottom-0 left-0 right-0 h-2 bg-gradient-to-r from-primary-dark via-primary-light to-primary-dark"></div>
  </div>
</template>

<script setup>
import { ref, onMounted, onUnmounted } from 'vue';
import { io } from 'socket.io-client';

const currentStudent = ref(null);
const liveTickerMsg = ref('');
const confettiCanvas = ref(null);
let socket = null;
let animationFrameId = null;

const createAvatarUrl = (name) => {
  const n = name || 'Student';
  return `https://ui-avatars.com/api/?name=${encodeURIComponent(n)}&background=f3f4f6&color=374151&size=512&font-size=0.33`;
};

const getProfilePicture = (photo, name) => {
  if (!photo) return createAvatarUrl(name);
  if (photo.startsWith('http') || photo.startsWith('data:')) return photo;
  return photo.startsWith('/') ? photo : `/${photo}`;
};

const handleImageError = (e) => {
  e.target.src = createAvatarUrl(currentStudent.value?.studentName || currentStudent.value?.fullName);
};

// Canvas UoG Confetti Particle Loop
const initConfetti = () => {
  const canvas = confettiCanvas.value;
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  
  let width = canvas.width = window.innerWidth;
  let height = canvas.height = window.innerHeight;
  
  const resizeHandler = () => {
    width = canvas.width = window.innerWidth;
    height = canvas.height = window.innerHeight;
  };
  window.addEventListener('resize', resizeHandler);

  const particleCount = 45;
  const particles = [];

  const colors = [
    { front: '#005EB8', back: '#004A94' }, // UoG Blue
    { front: '#3ABFF0', back: '#2A9FD0' }, // UoG Light Blue
    { front: '#3ADDC2', back: '#28BFA5' }, // UoG Turquoise
    { front: '#ffffff', back: '#e0e0e0' }  // Silver
  ];

  for (let i = 0; i < particleCount; i++) {
    particles.push({
      x: Math.random() * width,
      y: Math.random() * height - height,
      r: Math.random() * 6 + 4,
      d: Math.random() * particleCount,
      color: colors[Math.floor(Math.random() * colors.length)],
      tilt: Math.random() * 10 - 5,
      tiltAngleIncremental: Math.random() * 0.04 + 0.015,
      tiltAngle: Math.random() * Math.PI,
      speed: Math.random() * 1.2 + 0.8
    });
  }

  const draw = () => {
    ctx.clearRect(0, 0, width, height);

    for (let i = 0; i < particles.length; i++) {
      const p = particles[i];
      p.tiltAngle += p.tiltAngleIncremental;
      p.y += p.speed;
      p.x += Math.sin(p.tiltAngle) * 0.3;
      p.tilt = Math.sin(p.tiltAngle) * 12;

      // Wrap particles back to top
      if (p.y > height) {
        p.x = Math.random() * width;
        p.y = -20;
        p.tilt = Math.random() * 10 - 5;
        p.speed = Math.random() * 1.2 + 0.8;
      }

      ctx.beginPath();
      ctx.lineWidth = p.r / 2;
      ctx.strokeStyle = p.tilt > 0 ? p.color.front : p.color.back;
      ctx.moveTo(p.x + p.tilt + p.r / 2, p.y);
      ctx.lineTo(p.x + p.tilt, p.y + p.tilt + p.r / 2);
      ctx.stroke();
    }

    animationFrameId = requestAnimationFrame(draw);
  };

  draw();

  onUnmounted(() => {
    window.removeEventListener('resize', resizeHandler);
  });
};

onMounted(() => {
  let backendUrl = import.meta.env.VITE_API_URL || 'http://127.0.0.1:5000';
  if (backendUrl === '/api') backendUrl = 'http://127.0.0.1:5000';
  else backendUrl = backendUrl.replace('/api', '');

  socket = io(backendUrl, { 
    transports: ['websocket', 'polling'],
    auth: { public: true }
  });

  socket.on('connect', () => {
    const urlParams = new URLSearchParams(window.location.search);
    const campus = urlParams.get('campus') || 'HCM';
    socket.emit('ceremony:join', { role: 'display', name: 'Public Screen', campus });
  });

  socket.on('ceremony:student_updated', (data) => {
    if (data.status === 'on_stage') {
      currentStudent.value = data;
      liveTickerMsg.value = `${data.studentName} (${data.studentId}) - ${data.major}`;
    } else if (data.status === 'completed' || data.status === 'waiting' || data.status === 'ready') {
      if (currentStudent.value && currentStudent.value.queueId === data.queueId) {
        currentStudent.value = null;
        liveTickerMsg.value = '';
      } else if (!currentStudent.value && data.status === 'completed') {
        currentStudent.value = null;
        liveTickerMsg.value = '';
      }
    }
  });

  initConfetti();
});

onUnmounted(() => {
  if (socket) {
    socket.disconnect();
  }
  if (animationFrameId) {
    cancelAnimationFrame(animationFrameId);
  }
});
</script>

<style scoped>
@import url('https://fonts.googleapis.com/css2?family=Montserrat:wght@300;400;500;600;700;900&display=swap');

.font-sans {
  font-family: 'Montserrat', 'Inter', system-ui, -apple-system, sans-serif;
}

/* Custom Animations */
@keyframes pulse-slow {
  0%, 100% { opacity: 0.35; transform: scale(1); }
  50% { opacity: 0.65; transform: scale(1.05); }
}
.animate-pulse-slow {
  animation: pulse-slow 8s ease-in-out infinite;
}

@keyframes spin-slow {
  from { transform: rotate(0deg); }
  to { transform: rotate(360deg); }
}
.animate-spin-slow {
  animation: spin-slow 20s linear infinite;
}

/* UoG border running lights */
@keyframes light-sweep {
  0% { transform: translateX(-100%); }
  50%, 100% { transform: translateX(100vw); }
}
.animate-light-sweep-horizontal {
  animation: light-sweep 6s linear infinite;
}

@keyframes light-sweep-reverse {
  0% { transform: translateX(100%); }
  50%, 100% { transform: translateX(-100vw); }
}
.animate-light-sweep-horizontal-reverse {
  animation: light-sweep-reverse 6s linear infinite;
  animation-delay: 3s;
}

/* Marquee Scrolling Ticker */
@keyframes marquee {
  0% { transform: translate3d(0, 0, 0); }
  100% { transform: translate3d(-50%, 0, 0); }
}
.animate-marquee {
  animation: marquee 25s linear infinite;
  display: inline-block;
}

/* Stage Transition (Cinematic Fade & Scale) */
.stage-transition-enter-active,
.stage-transition-leave-active {
  transition: all 1.2s cubic-bezier(0.25, 1, 0.3, 1);
}

.stage-transition-enter-from {
  opacity: 0;
  transform: scale(0.92) translateY(50px);
  filter: blur(15px);
}

.stage-transition-leave-to {
  opacity: 0;
  transform: scale(1.08) translateY(-50px);
  filter: blur(15px);
}

/* Cinematic text drop-in reveal */
.cinematic-text {
  animation: cinematic-reveal 1.5s cubic-bezier(0.25, 1, 0.25, 1);
}
@keyframes cinematic-reveal {
  0% {
    letter-spacing: 0.2em;
    filter: blur(8px);
    opacity: 0;
  }
  100% {
    letter-spacing: normal;
    filter: blur(0);
    opacity: 1;
  }
}
</style>
