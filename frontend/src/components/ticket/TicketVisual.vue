<template>
  <!-- The Premium Ticket Card (Adaptive Theme & 3D Holographic Tilt) -->
  <div 
    ref="ticketCard" 
    @mousemove="handleMouseMove" 
    @mouseleave="handleMouseLeave"
    class="ticket-premium relative overflow-hidden rounded-[2.5rem] shadow-[0_30px_70px_rgba(0,0,0,0.12)] dark:shadow-[0_30px_70px_rgba(0,0,0,0.5)] border border-white/20 dark:border-white/10"
    :style="cardStyle"
  >
    <!-- Background Layers (Frosted Glass Base) -->
    <div class="absolute inset-0 bg-white/70 dark:bg-slate-950/70 backdrop-blur-2xl -z-20"></div>
    <div class="absolute inset-0 mesh-gradient opacity-10 dark:opacity-60 animate-mesh -z-10"></div>
    <div class="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] opacity-[0.02] dark:opacity-15 mix-blend-overlay -z-10"></div>
    
    <!-- Holographic Sheen Overlay (Dynamic Light Reflection) -->
    <div class="absolute inset-0 z-20 pointer-events-none transition-opacity duration-300" :style="sheenStyle"></div>

    <!-- Animated Glows -->
    <div class="absolute -top-32 -left-32 w-80 h-80 bg-indigo-500/10 dark:bg-indigo-600/30 rounded-full blur-[120px] animate-pulse"></div>
    <div class="absolute -bottom-32 -right-32 w-80 h-80 bg-purple-500/10 dark:bg-purple-600/30 rounded-full blur-[120px] animate-pulse" style="animation-delay: 1.5s"></div>

    <!-- Glass Container -->
    <div class="relative z-10 p-1">
      <div class="rounded-[2.4rem] overflow-hidden">
        <!-- Top Section (Branding) -->
        <div class="p-8 pb-4 flex items-start justify-between relative">
          <div>
            <div class="inline-flex items-center gap-2 px-3 py-1.5 bg-indigo-500/10 dark:bg-indigo-500/20 border border-indigo-500/20 dark:border-indigo-500/30 rounded-full mb-4">
              <span class="w-2.5 h-2.5 bg-indigo-500 dark:bg-indigo-400 rounded-full animate-pulse"></span>
              <span class="text-[10px] font-black uppercase tracking-[0.2em] text-indigo-600 dark:text-indigo-300">Official Entry Pass</span>
            </div>
            <h2 class="text-4xl font-black text-transparent bg-clip-text bg-gradient-to-r from-gray-900 via-indigo-950 to-gray-900 dark:from-white dark:via-indigo-200 dark:to-white tracking-tighter italic drop-shadow-sm dark:drop-shadow-lg">GREENWICH</h2>
            <p class="text-indigo-600/60 dark:text-indigo-400/80 text-[10px] font-black uppercase tracking-[0.4em] mt-2">Graduation Ceremony {{ ceremonyYear }}</p>
          </div>
          <div class="w-20 h-20 bg-white p-3 rounded-[2rem] shadow-xl dark:shadow-2xl rotate-3 group-hover:rotate-0 transition-all duration-500 transform hover:scale-110 border border-gray-100 dark:border-white/10">
            <img src="@/assets/images/Icon-Truong-Dai-hoc-Greenwich-Viet-Nam.webp" alt="Logo" class="w-full h-full object-contain" />
          </div>
        </div>

        <!-- Main Content (QR + Info) -->
        <div class="p-8 pt-4 flex flex-col md:flex-row items-center gap-12">
          <!-- QR Part -->
          <div class="flex-shrink-0 text-center space-y-4">
            <div class="qr-premium-wrapper p-5 bg-white rounded-[2.5rem] shadow-xl dark:shadow-[0_0_40px_rgba(0,0,0,0.5)] relative group/qr flex items-center justify-center border border-gray-50 dark:border-white/10">
              <div ref="qrCodeContainer" class="w-[200px] h-[200px] flex items-center justify-center overflow-hidden rounded-xl bg-white"></div>
              <div class="absolute inset-0 bg-indigo-500/5 opacity-0 group-hover/qr:opacity-100 transition-opacity rounded-[2.5rem] pointer-events-none"></div>
            </div>
            <div class="space-y-1">
              <p class="font-mono text-[10px] font-black text-gray-400 dark:text-indigo-400/60 tracking-[0.4em] uppercase">{{ ticket.ticketNumber }}</p>
              <div class="h-0.5 w-12 bg-gradient-to-r from-transparent via-indigo-500/20 dark:via-indigo-500/30 to-transparent mx-auto"></div>
            </div>
          </div>

          <!-- Info Part -->
          <div class="flex-1 w-full space-y-8">
            <!-- Name & ID -->
            <div class="space-y-5">
              <div>
                <p class="text-[10px] text-gray-400 dark:text-white/40 font-black uppercase tracking-widest mb-2">Graduand</p>
                <h3 class="text-3xl font-black text-gray-900 dark:text-white tracking-tight leading-tight">{{ user?.fullName || 'N/A' }}</h3>
                <div class="flex items-center gap-2 mt-2">
                   <span class="px-2.5 py-1 bg-indigo-550/10 dark:bg-white/10 rounded-lg text-[10px] font-black text-indigo-600 dark:text-indigo-300 tracking-widest border border-indigo-200/20 dark:border-white/10 uppercase">{{ user?.studentId || 'N/A' }}</span>
                </div>
              </div>
              
              <div class="grid grid-cols-2 gap-6 pt-6 border-t border-gray-100 dark:border-white/10">
                <div>
                  <p class="text-[10px] text-gray-400 dark:text-white/40 font-black uppercase tracking-widest mb-1.5">Date</p>
                  <p class="font-black text-gray-900 dark:text-white text-lg">{{ formattedDate }}</p>
                </div>
                <div>
                  <p class="text-[10px] text-gray-400 dark:text-white/40 font-black uppercase tracking-widest mb-1.5">Entry Time</p>
                  <p class="font-black text-gray-900 dark:text-white text-lg">{{ formattedTime }}</p>
                </div>
              </div>
            </div>

            <!-- Seating Details (Glass Capsule) -->
            <div class="p-5 rounded-2xl bg-gray-50/50 dark:bg-white/5 border border-gray-100 dark:border-white/10 backdrop-blur-xl shadow-sm dark:shadow-inner group/seat transition-all hover:bg-gray-100 dark:hover:bg-white/10">
              <p class="text-[10px] text-indigo-600 dark:text-indigo-400 font-black uppercase tracking-widest mb-3 flex items-center gap-2">
                <span class="material-symbols-outlined text-sm animate-bounce">event_seat</span>
                Seating Assignment
              </p>
              <p class="text-gray-900 dark:text-white font-black text-base tracking-wide">{{ seatList }}</p>
            </div>
          </div>
        </div>

        <!-- Footer (Safety Features) -->
        <div class="bg-gray-50/80 dark:bg-slate-950/40 border-t border-gray-100 dark:border-white/10 p-6 flex flex-wrap items-center justify-between gap-6">
          <div class="flex items-center gap-4">
            <div class="w-12 h-12 rounded-2xl bg-white dark:bg-white/5 flex items-center justify-center border border-gray-200 dark:border-white/10 shadow-sm dark:shadow-lg group-hover:border-indigo-500/50 transition-colors">
              <span class="material-symbols-outlined text-2xl" :class="ticket.isScanned ? 'text-emerald-500' : 'text-indigo-500 dark:text-indigo-400'">
                {{ ticket.isScanned ? 'check_circle' : 'verified_user' }}
              </span>
            </div>
            <div>
              <p class="text-[10px] text-gray-400 dark:text-white/40 font-black uppercase tracking-widest mb-0.5">Validation Status</p>
              <p class="font-black text-xs uppercase tracking-wider" :class="ticket.isScanned ? 'text-emerald-600 dark:text-emerald-400' : 'text-gray-900 dark:text-white'">
                {{ ticket.isScanned ? 'Used • Completed' : 'Active • Priority Entry' }}
              </p>
            </div>
          </div>
          
          <div class="flex-1 min-w-[100px] max-w-[200px]">
             <div class="h-1.5 w-full bg-gray-200 dark:bg-white/5 rounded-full overflow-hidden border border-gray-100 dark:border-white/5">
                <div class="h-full bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 animate-shimmer" style="width: 100%; background-size: 200% 100%"></div>
             </div>
          </div>
          
          <div class="text-right">
             <p class="text-[9px] text-gray-400 dark:text-white/30 font-black uppercase tracking-[0.2em]">Security Key</p>
             <p class="text-[11px] font-mono font-black text-indigo-600 dark:text-indigo-400 tracking-tighter">{{ ticket.id.slice(-16).toUpperCase() }}</p>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue';

defineProps({
  ticket: {
    type: Object,
    required: true
  },
  user: {
    type: Object,
    default: null
  },
  ceremonyYear: {
    type: [String, Number],
    required: true
  },
  formattedDate: {
    type: String,
    required: true
  },
  formattedTime: {
    type: String,
    required: true
  },
  seatList: {
    type: String,
    required: true
  }
});

const ticketCard = ref(null);
const qrCodeContainer = ref(null);

// 3D Tilt & Holographic Sheen logic
const rotateX = ref(0);
const rotateY = ref(0);
const sheenX = ref(50);
const sheenY = ref(50);
const isHovered = ref(false);

const handleMouseMove = (e) => {
  const card = ticketCard.value;
  if (!card) return;
  isHovered.value = true;
  
  const rect = card.getBoundingClientRect();
  const x = e.clientX - rect.left;
  const y = e.clientY - rect.top;
  
  const centerX = rect.width / 2;
  const centerY = rect.height / 2;
  
  // Max tilt angle: 10 degrees
  rotateX.value = -((y - centerY) / centerY) * 10;
  rotateY.value = ((x - centerX) / centerX) * 10;
  
  // Sheen coordinates
  sheenX.value = (x / rect.width) * 100;
  sheenY.value = (y / rect.height) * 100;
};

const handleMouseLeave = () => {
  isHovered.value = false;
  rotateX.value = 0;
  rotateY.value = 0;
};

const cardStyle = computed(() => {
  if (!isHovered.value) {
    return {
      transform: 'perspective(1000px) rotateX(0deg) rotateY(0deg) scale(1)',
      transition: 'transform 0.5s ease-out'
    };
  }
  return {
    transform: `perspective(1000px) rotateX(${rotateX.value}deg) rotateY(${rotateY.value}deg) scale(1.02)`,
    transition: 'transform 0.08s ease-out'
  };
});

const sheenStyle = computed(() => {
  if (!isHovered.value) {
    return { opacity: 0, transition: 'opacity 0.5s ease-out' };
  }
  return {
    opacity: 0.35,
    background: `radial-gradient(circle at ${sheenX.value}% ${sheenY.value}%, rgba(255,255,255,0.45) 0%, transparent 50%), linear-gradient(135deg, rgba(255,0,128,0.12) 0%, rgba(0,255,255,0.12) 40%, rgba(255,255,0,0.12) 80%)`,
    mixBlendMode: 'color-dodge',
  };
});

defineExpose({
  ticketCard,
  qrCodeContainer
});
</script>

<style scoped>
.ticket-premium {
  @apply relative;
  transform-style: preserve-3d;
}

.mesh-gradient {
  background: radial-gradient(circle at 20% 30%, rgba(99, 102, 241, 0.15) 0%, transparent 40%),
              radial-gradient(circle at 80% 70%, rgba(168, 85, 247, 0.15) 0%, transparent 40%);
}

.dark .mesh-gradient {
  background: radial-gradient(circle at 20% 30%, rgba(99, 102, 241, 0.35) 0%, transparent 50%),
              radial-gradient(circle at 80% 70%, rgba(168, 85, 247, 0.35) 0%, transparent 50%);
}

.animate-shimmer {
  background: linear-gradient(
    90deg,
    rgba(99, 102, 241, 0.2) 25%,
    rgba(168, 85, 247, 0.4) 50%,
    rgba(99, 102, 241, 0.2) 75%
  );
  background-size: 200% 100%;
  animation: shimmer 3s infinite linear;
}

@keyframes shimmer {
  0% { background-position: 200% 0; }
  100% { background-position: -200% 0; }
}
</style>
