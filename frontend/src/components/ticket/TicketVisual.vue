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

    <!-- Sparkling Glitter Dust Layer -->
    <div class="absolute inset-0 z-21 pointer-events-none mix-blend-color-dodge bg-sparkles animate-glitter" :style="glitterStyle"></div>

    <!-- Gold Baroque Corner Ornaments -->
    <div v-if="borderStyle === 'gold-baroque'" class="absolute inset-0 pointer-events-none z-30 baroque-border m-4 rounded-[2.1rem]">
      <!-- Top Left -->
      <svg class="absolute top-2 left-2 w-16 h-16 text-amber-500" viewBox="0 0 100 100" fill="none">
        <defs>
          <linearGradient id="baroqueGold" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stop-color="#fffbeb" />
            <stop offset="20%" stop-color="#fde68a" />
            <stop offset="40%" stop-color="#fbbf24" />
            <stop offset="60%" stop-color="#d97706" />
            <stop offset="80%" stop-color="#fbbf24" />
            <stop offset="100%" stop-color="#92400e" />
          </linearGradient>
        </defs>
        <path d="M 10 10 Q 40 10 40 40 Q 30 25 10 20 Q 25 30 20 50 Q 15 35 10 30" stroke="url(#baroqueGold)" stroke-width="2" stroke-linecap="round"/>
        <path d="M 10 10 L 10 40 C 15 30 25 25 30 10 Z" fill="url(#baroqueGold)" opacity="0.15"/>
        <path d="M 15 15 C 25 15 35 25 35 35" stroke="url(#baroqueGold)" stroke-width="1" stroke-dasharray="2,2"/>
        <circle cx="40" cy="40" r="3" fill="url(#baroqueGold)" />
        <circle cx="20" cy="50" r="2.5" fill="url(#baroqueGold)" />
      </svg>
      <!-- Top Right -->
      <svg class="absolute top-2 right-2 w-16 h-16 text-amber-500 transform rotate-90" viewBox="0 0 100 100" fill="none">
        <path d="M 10 10 Q 40 10 40 40 Q 30 25 10 20 Q 25 30 20 50 Q 15 35 10 30" stroke="url(#baroqueGold)" stroke-width="2" stroke-linecap="round"/>
        <path d="M 10 10 L 10 40 C 15 30 25 25 30 10 Z" fill="url(#baroqueGold)" opacity="0.15"/>
        <path d="M 15 15 C 25 15 35 25 35 35" stroke="url(#baroqueGold)" stroke-width="1" stroke-dasharray="2,2"/>
        <circle cx="40" cy="40" r="3" fill="url(#baroqueGold)" />
        <circle cx="20" cy="50" r="2.5" fill="url(#baroqueGold)" />
      </svg>
      <!-- Bottom Left -->
      <svg class="absolute bottom-2 left-2 w-16 h-16 text-amber-500 transform -rotate-90" viewBox="0 0 100 100" fill="none">
        <path d="M 10 10 Q 40 10 40 40 Q 30 25 10 20 Q 25 30 20 50 Q 15 35 10 30" stroke="url(#baroqueGold)" stroke-width="2" stroke-linecap="round"/>
        <path d="M 10 10 L 10 40 C 15 30 25 25 30 10 Z" fill="url(#baroqueGold)" opacity="0.15"/>
        <path d="M 15 15 C 25 15 35 25 35 35" stroke="url(#baroqueGold)" stroke-width="1" stroke-dasharray="2,2"/>
        <circle cx="40" cy="40" r="3" fill="url(#baroqueGold)" />
        <circle cx="20" cy="50" r="2.5" fill="url(#baroqueGold)" />
      </svg>
      <!-- Bottom Right -->
      <svg class="absolute bottom-2 right-2 w-16 h-16 text-amber-500 transform rotate-180" viewBox="0 0 100 100" fill="none">
        <path d="M 10 10 Q 40 10 40 40 Q 30 25 10 20 Q 25 30 20 50 Q 15 35 10 30" stroke="url(#baroqueGold)" stroke-width="2" stroke-linecap="round"/>
        <path d="M 10 10 L 10 40 C 15 30 25 25 30 10 Z" fill="url(#baroqueGold)" opacity="0.15"/>
        <path d="M 15 15 C 25 15 35 25 35 35" stroke="url(#baroqueGold)" stroke-width="1" stroke-dasharray="2,2"/>
        <circle cx="40" cy="40" r="3" fill="url(#baroqueGold)" />
        <circle cx="20" cy="50" r="2.5" fill="url(#baroqueGold)" />
      </svg>
    </div>

    <!-- Animated Glows -->
    <div class="absolute -top-32 -left-32 w-80 h-80 bg-indigo-500/10 dark:bg-indigo-600/30 rounded-full blur-[120px] animate-pulse"></div>
    <div class="absolute -bottom-32 -right-32 w-80 h-80 bg-purple-500/10 dark:bg-purple-600/30 rounded-full blur-[120px] animate-pulse" style="animation-delay: 1.5s"></div>

    <!-- Glass Container -->
    <div class="relative z-10 p-1">
      <div class="rounded-[2.4rem] overflow-hidden">
        <!-- Top Section (Branding) -->
        <div class="p-5 sm:p-8 pb-4 flex items-start justify-between relative">
          <div>
            <div class="inline-flex items-center gap-2 px-3 py-1.5 bg-indigo-500/10 dark:bg-indigo-500/20 border border-indigo-500/20 dark:border-indigo-500/30 rounded-full mb-4">
              <span class="w-2.5 h-2.5 bg-indigo-500 dark:bg-indigo-400 rounded-full animate-pulse"></span>
              <span class="text-[10px] font-black uppercase tracking-[0.2em] text-indigo-600 dark:text-indigo-300">{{ $t('student.ticket_view.official_entry_pass') }}</span>
            </div>
            <h2 class="text-2xl sm:text-4xl font-black text-transparent bg-clip-text bg-gradient-to-r from-gray-900 via-indigo-950 to-gray-900 dark:from-white dark:via-indigo-200 dark:to-white tracking-tighter italic drop-shadow-sm dark:drop-shadow-lg">GREENWICH</h2>
            <p class="text-indigo-600/60 dark:text-indigo-400/80 text-[10px] font-black uppercase tracking-[0.4em] mt-2">{{ $t('student.timeline_events.ceremony_title') }} {{ ceremonyYear }}</p>
          </div>
          <!-- 3D Gilded Royal Badge -->
          <div class="royal-badge-3d w-16 h-16 sm:w-24 sm:h-24 select-none shrink-0 flex items-center justify-center relative">
            <div class="badge-body">
              <div class="badge-specular-glow" :style="badgeGlowStyle"></div>
              <img src="@/assets/images/Logo Greenwich Light.webp" alt="Logo" class="badge-logo" />
            </div>
          </div>
        </div>

        <!-- Main Content (QR + Info) -->
        <div class="p-5 sm:p-8 pt-4 flex flex-col md:flex-row items-center gap-6 md:gap-12">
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
          <div class="flex-1 w-full space-y-6 sm:space-y-8">
            <!-- Name & ID -->
            <div class="space-y-4 sm:space-y-5">
              <div>
                <p class="text-[10px] text-gray-400 dark:text-white/40 font-black uppercase tracking-widest mb-2">{{ $t('student.ticket_view.graduand') }}</p>
                <h3 class="text-xl sm:text-3xl font-black text-gray-900 dark:text-white tracking-tight leading-tight">{{ displayName || $t('student.profile_view.default_student') }}</h3>
                <div class="flex items-center gap-2 mt-2">
                   <span class="px-2.5 py-1 bg-indigo-550/10 dark:bg-white/10 rounded-lg text-[10px] font-black text-indigo-600 dark:text-indigo-300 tracking-widest border border-indigo-200/20 dark:border-white/10 uppercase">{{ user?.studentId || 'N/A' }}</span>
                </div>
              </div>
              
              <div class="grid grid-cols-2 gap-4 sm:gap-6 pt-4 sm:pt-6 border-t border-gray-100 dark:border-white/10">
                <div>
                  <p class="text-[10px] text-gray-400 dark:text-white/40 font-black uppercase tracking-widest mb-1.5">{{ $t('common.date') }}</p>
                  <p class="font-black text-gray-900 dark:text-white text-sm sm:text-lg">{{ formattedDate }}</p>
                </div>
                <div>
                  <p class="text-[10px] text-gray-400 dark:text-white/40 font-black uppercase tracking-widest mb-1.5">{{ $t('student.ticket_view.entry_time') }}</p>
                  <p class="font-black text-gray-900 dark:text-white text-sm sm:text-lg">{{ formattedTime }}</p>
                </div>
              </div>
            </div>

            <!-- Seating Details (Glass Capsule) -->
            <div class="p-5 rounded-2xl bg-gray-50/50 dark:bg-white/5 border border-gray-100 dark:border-white/10 backdrop-blur-xl shadow-sm dark:shadow-inner group/seat transition-all hover:bg-gray-100 dark:hover:bg-white/10">
              <p class="text-[10px] text-indigo-600 dark:text-indigo-400 font-black uppercase tracking-widest mb-3 flex items-center gap-2">
                <span class="material-symbols-outlined text-sm animate-bounce">event_seat</span>
                {{ $t('student.ticket_view.seating_assignment') }}
              </p>
              <p class="text-gray-900 dark:text-white font-black text-base tracking-wide">{{ seatList }}</p>
            </div>
          </div>
        </div>

        <!-- Footer (Safety Features) -->
        <div class="bg-gray-50/80 dark:bg-slate-950/40 border-t border-gray-100 dark:border-white/10 p-4 sm:p-6 flex flex-wrap items-center justify-between gap-4 sm:gap-6">
          <div class="flex items-center gap-4">
            <div class="w-12 h-12 rounded-2xl bg-white dark:bg-white/5 flex items-center justify-center border border-gray-200 dark:border-white/10 shadow-sm dark:shadow-lg group-hover:border-indigo-500/50 transition-colors">
              <span class="material-symbols-outlined text-2xl" :class="ticket.isScanned ? 'text-emerald-500' : 'text-indigo-500 dark:text-indigo-400'">
                {{ ticket.isScanned ? 'check_circle' : 'verified_user' }}
              </span>
            </div>
            <div>
              <p class="text-[10px] text-gray-400 dark:text-white/40 font-black uppercase tracking-widest mb-0.5">{{ $t('student.ticket_view.validation_status') }}</p>
              <p class="font-black text-xs uppercase tracking-wider" :class="ticket.isScanned ? 'text-emerald-600 dark:text-emerald-400' : 'text-gray-900 dark:text-white'">
                {{ ticket.isScanned ? $t('student.ticket_view.used_completed') : $t('student.ticket_view.active_priority_entry') }}
              </p>
            </div>
          </div>
          
          <div class="flex-1 min-w-[100px] max-w-[200px]">
             <div class="h-1.5 w-full bg-gray-200 dark:bg-white/5 rounded-full overflow-hidden border border-gray-100 dark:border-white/5">
                <div class="h-full bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 animate-shimmer" style="width: 100%; background-size: 200% 100%"></div>
             </div>
          </div>
          
          <div class="text-right">
             <p class="text-[9px] text-gray-400 dark:text-white/30 font-black uppercase tracking-[0.2em]">{{ $t('student.ticket_view.security_key') }}</p>
             <p class="text-[11px] font-mono font-black text-indigo-600 dark:text-indigo-400 tracking-tighter">{{ ticket.id.slice(-16).toUpperCase() }}</p>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue';
import { useI18n } from 'vue-i18n';
import { removeVietnameseTones } from '@/utils/helpers';

const props = defineProps({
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
  },
  borderStyle: {
    type: String,
    default: 'none'
  }
});

const { locale } = useI18n();

const displayName = computed(() => {
  const name = props.user?.fullName || '';
  if (locale.value === 'en') {
    return removeVietnameseTones(name);
  }
  return name;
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
    return { opacity: 0, transition: 'opacity 0.6s ease-out' };
  }
  const angle1 = (sheenX.value + sheenY.value) * 1.8;
  const angle2 = (sheenX.value - sheenY.value) * 1.8 + 180;
  return {
    opacity: 0.65,
    background: `
      radial-gradient(circle at ${sheenX.value}% ${sheenY.value}%, rgba(255, 255, 255, 0.8) 0%, rgba(255, 255, 255, 0.15) 20%, transparent 50%),
      linear-gradient(${angle1}deg, rgba(255, 0, 128, 0.25) 0%, rgba(0, 255, 255, 0.2) 20%, rgba(255, 255, 0, 0.2) 40%, rgba(0, 255, 128, 0.25) 60%, rgba(128, 0, 255, 0.2) 80%, rgba(255, 0, 128, 0.25) 100%),
      linear-gradient(${angle2}deg, rgba(255, 255, 255, 0.1) 0%, transparent 50%, rgba(0, 0, 0, 0.15) 100%)
    `,
    mixBlendMode: 'color-dodge',
    filter: 'contrast(1.3) saturate(1.65)'
  };
});

const glitterStyle = computed(() => {
  if (!isHovered.value) {
    return {
      opacity: 0.45,
      transform: 'scale(1)',
      transition: 'all 0.6s ease'
    };
  }
  const dx = (sheenX.value - 50) * 0.12;
  const dy = (sheenY.value - 50) * 0.12;
  return {
    opacity: 0.8,
    transform: `translate(${dx}px, ${dy}px) scale(1.05)`,
    transition: 'transform 0.1s ease-out, opacity 0.3s ease'
  };
});

const badgeGlowStyle = computed(() => {
  if (!isHovered.value) {
    return {
      transform: 'translate3d(-50%, -50%, 20px) rotate(-45deg)',
      opacity: 0.2,
      transition: 'all 0.6s ease'
    };
  }
  const tx = ((sheenX.value - 50) * 1.5) - 50;
  const ty = ((sheenY.value - 50) * 1.5) - 50;
  return {
    transform: `translate3d(${tx}%, ${ty}%, 20px) rotate(-45deg)`,
    opacity: 0.9,
    transition: 'transform 0.1s ease-out, opacity 0.2s ease'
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

/* Baroque Border Styling */
.baroque-border {
  border: 6px double transparent;
  background-image: linear-gradient(rgba(255, 255, 255, 0), rgba(255, 255, 255, 0)), 
                    linear-gradient(135deg, #fffbeb 0%, #fde68a 25%, #fbbf24 50%, #d97706 75%, #92400e 100%);
  background-origin: border-box;
  background-clip: content-box, border-box;
  filter: drop-shadow(0 0 8px rgba(245, 158, 11, 0.25));
  transition: all 0.5s ease;
}
.ticket-premium:hover .baroque-border {
  filter: drop-shadow(0 0 16px rgba(245, 158, 11, 0.45));
}

/* 3D Gilded Royal Badge Styles */
.royal-badge-3d {
  perspective: 500px;
  transform-style: preserve-3d;
  transition: transform 0.5s cubic-bezier(0.25, 1, 0.5, 1);
}
.ticket-premium:hover .royal-badge-3d {
  transform: scale(1.1) rotate(6deg) translateZ(30px);
}
.badge-body {
  width: 60px;
  height: 60px;
  border-radius: 50%;
  background: conic-gradient(
    from 0deg,
    #dfaf37 0deg,
    #b38728 60deg,
    #f9e49f 120deg,
    #dfaf37 180deg,
    #b38728 240deg,
    #f9e49f 300deg,
    #dfaf37 360deg
  );
  border: 4px double #f9e49f;
  box-shadow: 
    0 12px 28px rgba(0, 0, 0, 0.35),
    inset 0 0 15px rgba(0, 0, 0, 0.2),
    0 0 0 2px #b38728;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 6px;
  position: relative;
  overflow: hidden;
  transform-style: preserve-3d;
}
@media (min-width: 640px) {
  .badge-body {
    width: 80px;
    height: 80px;
    padding: 8px;
  }
}
.badge-body::before {
  content: '';
  position: absolute;
  inset: 2px;
  border-radius: 50%;
  border: 1.5px dashed rgba(255, 255, 255, 0.5);
  pointer-events: none;
}
.badge-logo {
  width: 85%;
  height: 85%;
  object-fit: contain;
  filter: drop-shadow(0 4px 8px rgba(0, 0, 0, 0.4)) brightness(1.1);
  transform: translateZ(15px);
}
.badge-specular-glow {
  position: absolute;
  top: 0;
  left: 0;
  width: 200%;
  height: 200%;
  background: linear-gradient(
    45deg,
    transparent 40%,
    rgba(255, 255, 255, 0.95) 50%,
    transparent 60%
  );
  z-index: 25;
  pointer-events: none;
  mix-blend-mode: overlay;
  transform: translate(-50%, -50%) rotate(-45deg);
}

/* Sparkling Glitter Background */
.bg-sparkles {
  background-image: 
    radial-gradient(1.2px 1.2px at 15% 25%, #ffffff, transparent),
    radial-gradient(1px 1px at 35% 45%, #ffffff, transparent),
    radial-gradient(1.8px 1.8px at 55% 65%, #ffd700, transparent),
    radial-gradient(1.2px 1.2px at 75% 85%, #ffffff, transparent),
    radial-gradient(2px 2px at 85% 15%, #ffd700, transparent),
    radial-gradient(1.2px 1.2px at 25% 75%, #ffffff, transparent),
    radial-gradient(1.8px 1.8px at 65% 35%, #ffd700, transparent);
  background-size: 240px 240px;
}
@keyframes glitter {
  0% { background-position: 0% 0%; opacity: 0.3; }
  50% { background-position: 120px 60px; opacity: 0.6; }
  100% { background-position: 240px 240px; opacity: 0.3; }
}
.animate-glitter {
  animation: glitter 12s linear infinite;
}
</style>
