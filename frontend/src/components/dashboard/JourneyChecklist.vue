<template>
  <div class="glass-card p-8 border-none shadow-premium relative overflow-hidden group">
    <!-- Top Header of Checklist -->
    <div class="flex items-center justify-between mb-8">
      <div class="space-y-1">
        <h2 class="text-2xl font-black text-slate-800 dark:text-white flex items-center gap-3">
          {{ $t('journey.title') }}
        </h2>
        <p class="text-[10px] text-gray-400 font-bold uppercase tracking-widest pl-1">{{ $t('journey.subtitle') }}</p>
      </div>
      <div class="px-4 py-2 rounded-xl bg-indigo-500/10 dark:bg-indigo-500/20 border border-indigo-500/20 dark:border-indigo-500/30 shadow-sm">
        <span class="text-sm font-black text-indigo-600 dark:text-indigo-400 font-mono">{{ completedTasks }} / {{ totalTasks }} Completed</span>
      </div>
    </div>

    <!-- Cosmic Constellation Roadmap -->
    <div v-if="!loading" class="relative w-full overflow-x-auto py-8 mb-10 bg-slate-950/90 dark:bg-black/60 rounded-3xl border border-white/10 backdrop-blur-md px-4 select-none scrollbar-thin">
      <!-- Starry Background Overlay -->
      <div class="absolute inset-0 bg-stars opacity-40 pointer-events-none"></div>
      
      <!-- Particle Glitter Burst Canvas -->
      <canvas ref="constellationCanvas" class="absolute inset-0 pointer-events-none z-20 w-full h-full rounded-3xl"></canvas>

      <!-- Interactive SVG Constellation -->
      <svg class="w-[800px] h-[200px] mx-auto relative z-10" viewBox="0 0 800 200">
        <defs>
          <!-- Gradients for lines -->
          <linearGradient id="line-glow" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stop-color="#fbbf24" />
            <stop offset="50%" stop-color="#f59e0b" />
            <stop offset="100%" stop-color="#6366f1" />
          </linearGradient>
          <linearGradient id="line-inactive" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stop-color="#3b82f6" stop-opacity="0.1" />
            <stop offset="100%" stop-color="#6366f1" stop-opacity="0.1" />
          </linearGradient>
          <!-- Shadow filter for tooltip and nodes -->
          <filter id="tooltipShadow" x="-20%" y="-20%" width="140%" height="140%">
            <feDropShadow dx="0" dy="6" stdDeviation="5" flood-color="#000000" flood-opacity="0.6"/>
          </filter>
        </defs>

        <!-- Dynamic Constellation Lines -->
        <g stroke-linecap="round">
          <!-- Line 1 -> 2 -->
          <line x1="60" y1="100" x2="190" y2="50" 
            :stroke="checklist[0]?.completed ? 'url(#line-glow)' : 'rgba(255,255,255,0.08)'"
            :stroke-width="checklist[0]?.completed ? '4' : '2'"
            :class="{ 'animate-dash': checklist[0]?.completed }"
            stroke-dasharray="8,6"
          />
          <!-- Line 2 -> 3 -->
          <line x1="190" y1="50" x2="320" y2="140" 
            :stroke="checklist[1]?.completed ? 'url(#line-glow)' : 'rgba(255,255,255,0.08)'"
            :stroke-width="checklist[1]?.completed ? '4' : '2'"
            :class="{ 'animate-dash': checklist[1]?.completed }"
            stroke-dasharray="8,6"
          />
          <!-- Line 3 -> 4 -->
          <line x1="320" y1="140" x2="450" y2="60" 
            :stroke="checklist[2]?.completed ? 'url(#line-glow)' : 'rgba(255,255,255,0.08)'"
            :stroke-width="checklist[2]?.completed ? '4' : '2'"
            :class="{ 'animate-dash': checklist[2]?.completed }"
            stroke-dasharray="8,6"
          />
          <!-- Line 4 -> 5 -->
          <line x1="450" y1="60" x2="580" y2="130" 
            :stroke="checklist[3]?.completed ? 'url(#line-glow)' : 'rgba(255,255,255,0.08)'"
            :stroke-width="checklist[3]?.completed ? '4' : '2'"
            :class="{ 'animate-dash': checklist[3]?.completed }"
            stroke-dasharray="8,6"
          />
          <!-- Line 5 -> 6 -->
          <line x1="580" y1="130" x2="710" y2="80" 
            :stroke="checklist[4]?.completed ? 'url(#line-glow)' : 'rgba(255,255,255,0.08)'"
            :stroke-width="checklist[4]?.completed ? '4' : '2'"
            :class="{ 'animate-dash': checklist[4]?.completed }"
            stroke-dasharray="8,6"
          />
        </g>

        <!-- Star Nodes -->
        <g v-for="(item, index) in checklist" :key="'star-' + index" 
          @click="!item.locked && scrollToStep(index)" 
          @mouseenter="activeTooltip = index"
          @mouseleave="activeTooltip = null"
          class="cursor-pointer group/star transition-all duration-300"
        >
          <!-- Outer Pulsing Glow (Active/Next Step) -->
          <circle 
            v-if="!item.completed && !item.locked"
            :cx="starCoordinates[index].x" 
            :cy="starCoordinates[index].y" 
            r="16" 
            class="fill-indigo-500/10 stroke-indigo-400/40 stroke-[2] animate-ping"
          />
          
          <!-- Outer Glow for Completed -->
          <circle 
            v-if="item.completed"
            :cx="starCoordinates[index].x" 
            :cy="starCoordinates[index].y" 
            r="15" 
            class="fill-amber-400/30 filter blur-[4px]"
          />

          <!-- Star Circle Base -->
          <circle 
            :cx="starCoordinates[index].x" 
            :cy="starCoordinates[index].y" 
            :r="item.completed ? 10 : 8"
            :class="[
              item.completed ? 'fill-amber-400 stroke-amber-200 stroke-[3] filter drop-shadow-[0_0_8px_rgba(251,191,36,0.8)] completed-star' :
              item.locked ? 'fill-slate-800 stroke-slate-700 stroke-2' :
              'fill-indigo-500 stroke-indigo-300 stroke-[3] filter drop-shadow-[0_0_8px_rgba(99,102,241,0.8)]'
            ]"
            class="transition-all duration-300 group-hover/star:scale-125"
          />

          <!-- Lock Icon for Locked steps -->
          <text 
            v-if="item.locked" 
            :x="starCoordinates[index].x" 
            :y="starCoordinates[index].y + 3.5" 
            text-anchor="middle" 
            class="font-symbols fill-slate-500 text-[9px] pointer-events-none"
          >lock</text>

          <!-- Number for Active/Completed steps -->
          <text 
            v-else 
            :x="starCoordinates[index].x" 
            :y="starCoordinates[index].y + 3" 
            text-anchor="middle" 
            class="font-mono text-[9px] font-black pointer-events-none"
            :class="item.completed ? 'fill-amber-950' : 'fill-white'"
          >
            {{ index + 1 }}
          </text>

          <!-- Label Below Star Node -->
          <text 
            :x="starCoordinates[index].x" 
            :y="starCoordinates[index].y + 28" 
            text-anchor="middle" 
            class="text-[10px] font-black uppercase tracking-wider transition-colors duration-300 pointer-events-none"
            :class="[
              item.completed ? 'fill-amber-400 font-bold group-hover/star:fill-amber-300' :
              item.locked ? 'fill-slate-600' :
              'fill-indigo-300 font-bold group-hover/star:fill-indigo-200'
            ]"
          >
            {{ getShortLabel(item.label) }}
          </text>
        </g>

        <!-- SVG Tooltip -->
        <g 
          v-if="activeTooltip !== null" 
          :transform="`translate(${starCoordinates[activeTooltip].x}, ${starCoordinates[activeTooltip].y - 65})`"
          class="pointer-events-none transition-all duration-300 z-50"
        >
          <!-- Tooltip Glassmorphic Background -->
          <rect 
            x="-80" 
            y="-45" 
            width="160" 
            height="55" 
            rx="12" 
            fill="rgba(15, 23, 42, 0.92)" 
            stroke="url(#line-glow)" 
            stroke-width="1.5"
            filter="url(#tooltipShadow)"
          />
          <!-- Triangle pointer at the bottom -->
          <polygon points="-6,10 6,10 0,16" fill="rgba(15, 23, 42, 0.92)" />
          <line x1="-6" y1="10" x2="0" y2="16" stroke="#f59e0b" stroke-width="1" />
          <line x1="0" y1="16" x2="6" y2="10" stroke="#6366f1" stroke-width="1" />
          
          <!-- Tooltip Header -->
          <circle 
            cx="-68" 
            cy="-32" 
            r="3" 
            :class="[
              checklist[activeTooltip]?.completed ? 'fill-emerald-400' :
              checklist[activeTooltip]?.locked ? 'fill-slate-500' : 'fill-indigo-400 animate-pulse'
            ]"
          />
          <text 
            x="-60" 
            y="-29" 
            fill="rgba(255, 255, 255, 0.5)"
            class="font-mono text-[7.5px] font-black uppercase tracking-wider"
          >
            STEP {{ activeTooltip + 1 }}
          </text>
          
          <!-- Tooltip Title (label) -->
          <text 
            x="-68" 
            y="-16" 
            fill="#ffffff"
            class="text-[9.5px] font-black uppercase tracking-tight"
          >
            {{ getShortLabel(checklist[activeTooltip]?.label) }}
          </text>

          <!-- Status badge text -->
          <text 
            x="-68" 
            y="-2" 
            class="text-[7.5px] font-black uppercase tracking-widest font-mono"
            :class="[
              checklist[activeTooltip]?.completed ? 'fill-emerald-400' :
              checklist[activeTooltip]?.locked ? 'fill-slate-500' : 'fill-indigo-400'
            ]"
          >
            {{ checklist[activeTooltip]?.completed ? '✓ Completed' : (checklist[activeTooltip]?.locked ? '🔒 Locked' : '● In Progress') }}
          </text>
        </g>
      </svg>

      <!-- Click Helper Hint -->
      <div class="absolute bottom-2 right-4 text-[9px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-widest pointer-events-none">
        ⭐ Bấm vào ngôi sao để di chuyển đến vị trí chi tiết
      </div>
    </div>

    <!-- Steps Layout -->
    <div class="grid grid-cols-1 gap-4">
      <template v-if="loading">
         <div v-for="i in 5" :key="i" class="p-5 rounded-3xl border border-gray-100 dark:border-gray-800 flex items-center gap-5">
            <SkeletonLoader width="40px" height="40px" variant="circle" />
            <div class="flex-1 space-y-2">
              <SkeletonLoader width="60%" height="18px" />
              <SkeletonLoader width="40%" height="14px" />
            </div>
         </div>
      </template>
      <template v-else>
        <div
          v-for="(item, index) in checklist"
          :key="item.label"
          :id="'step-' + index"
          @click="!item.locked && $router.push(item.path)"
          class="group p-5 rounded-3xl border-2 transition-all duration-300 relative overflow-hidden flex flex-col md:flex-row md:items-center justify-between gap-4 scroll-mt-20"
          :class="[
            item.locked 
              ? 'bg-gray-50/50 dark:bg-slate-900/20 border-gray-100 dark:border-white/5 opacity-50 cursor-not-allowed' 
              : item.completed
                ? 'bg-emerald-500/[0.03] dark:bg-emerald-500/[0.02] border-emerald-500/20 dark:border-emerald-500/10 hover:border-emerald-500/40 cursor-pointer shadow-sm hover:shadow-[0_0_15px_rgba(16,185,129,0.1)]'
                : 'bg-white dark:bg-slate-900/40 border-gray-200/60 dark:border-white/5 hover:border-indigo-500/50 hover:shadow-lg hover:-translate-y-0.5 cursor-pointer'
          ]"
        >
          <div class="flex items-center gap-5 relative z-10 flex-1 min-w-0">
            <!-- Step Number -->
            <div class="w-10 h-10 rounded-2xl flex items-center justify-center font-black text-xs font-mono shadow-inner shrink-0" 
              :class="item.completed ? 'bg-emerald-500/10 text-emerald-600 dark:bg-emerald-500/20 dark:text-emerald-400' : 'bg-gray-100 text-gray-400 dark:bg-slate-800 dark:text-slate-500'">
              {{ (index + 1).toString().padStart(2, '0') }}
            </div>
            
            <!-- Step Icon Box -->
            <div class="w-12 h-12 rounded-2xl flex items-center justify-center transition-all duration-500 group-hover:scale-110 shadow-md shrink-0" :class="{
              'bg-gradient-to-br from-indigo-500 to-purple-600 text-white shadow-[0_4px_12px_rgba(99,102,241,0.25)]': !item.locked && !item.completed,
              'bg-emerald-500 text-white shadow-[0_4px_12px_rgba(16,185,129,0.25)]': item.completed,
              'bg-gray-200 text-gray-400 dark:bg-slate-800 dark:text-slate-600': item.locked
            }">
              <span v-if="item.locked" class="material-symbols-outlined text-xl">lock</span>
              <span v-else-if="item.completed" class="material-symbols-outlined text-xl italic font-black">done_all</span>
              <span v-else class="material-symbols-outlined text-xl">{{ item.icon }}</span>
            </div>

            <!-- Text Content -->
            <div class="flex-1 min-w-0">
              <p class="font-black text-lg tracking-tight mb-0.5" :class="{
                'text-slate-800 dark:text-white': !item.locked && !item.completed,
                'text-gray-400 dark:text-gray-600': item.locked,
                'text-emerald-600 dark:text-emerald-400': item.completed
              }">
                {{ item.label }}
              </p>
              <p class="text-xs text-gray-500 dark:text-slate-400 font-medium tracking-tight truncate">{{ item.description }}</p>
            </div>
          </div>

          <!-- Action / Status Badge -->
          <div class="flex items-center justify-end shrink-0 relative z-10 pl-15 md:pl-0">
            <button
              v-if="!item.completed && !item.locked"
              class="px-5 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 dark:bg-white dark:hover:bg-gray-100 text-white dark:text-slate-900 text-xs font-black transition-all shadow-md active:scale-95 btn-ripple"
              @click.stop="$router.push(item.path)"
            >
              {{ item.action }}
            </button>
            
            <div v-else-if="item.completed" class="flex flex-col items-center">
              <div class="w-8 h-8 rounded-full bg-emerald-500/10 flex items-center justify-center text-emerald-500 mb-1">
                <span class="material-symbols-outlined text-sm font-bold">verified</span>
              </div>
              <span class="text-[8px] font-black uppercase text-emerald-500/80 tracking-widest">{{ $t('common.success_badge') }}</span>
            </div>
            
            <div v-else class="text-[10px] font-black text-gray-300 dark:text-slate-700 uppercase tracking-widest flex items-center gap-1">
              <span class="material-symbols-outlined text-xs">lock</span> Locked
            </div>
          </div>
        </div>
      </template>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, watch } from 'vue';
import SkeletonLoader from '@/components/common/SkeletonLoader.vue';

const props = defineProps({
  loading: {
    type: Boolean,
    required: true
  },
  checklist: {
    type: Array,
    required: true
  },
  completedTasks: {
    type: Number,
    required: true
  },
  totalTasks: {
    type: Number,
    required: true
  }
});

const constellationCanvas = ref(null);
const activeTooltip = ref(null);

const starCoordinates = [
  { x: 60, y: 100 },
  { x: 190, y: 50 },
  { x: 320, y: 140 },
  { x: 450, y: 60 },
  { x: 580, y: 130 },
  { x: 710, y: 80 }
];

const getShortLabel = (label) => {
  if (!label) return '';
  const l = label.toLowerCase();
  if (l.includes('register') || l.includes('đăng ký')) return 'Registration';
  if (l.includes('ticket') || l.includes('vé')) return 'Ticket';
  if (l.includes('gown') || l.includes('lễ phục')) {
    if (l.includes('return') || l.includes('trả')) return 'Gown Return';
    return 'Gown Select';
  }
  if (l.includes('payment') || l.includes('thanh toán')) return 'Payment';
  if (l.includes('seat') || l.includes('chỗ ngồi')) return 'Seats';
  return label;
};

const scrollToStep = (index) => {
  const el = document.getElementById('step-' + index);
  if (el) {
    el.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }
};

const triggerGlitterBurst = (starIndex) => {
  const canvas = constellationCanvas.value;
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  
  const rect = canvas.getBoundingClientRect();
  canvas.width = rect.width;
  canvas.height = rect.height;

  // Scale SVG dimensions to real canvas dimensions
  const scaleX = rect.width / 800;
  const scaleY = rect.height / 200;

  const targetStar = starCoordinates[starIndex] || starCoordinates[0];
  const startX = targetStar.x * scaleX;
  const startY = targetStar.y * scaleY;

  const particles = [];
  const particleCount = 50;

  for (let i = 0; i < particleCount; i++) {
    const angle = Math.random() * Math.PI * 2;
    const speed = Math.random() * 3.5 + 1.5;
    particles.push({
      x: startX,
      y: startY,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed - (Math.random() * 1.2), // gentle upwards movement
      size: Math.random() * 2.5 + 0.8,
      color: i % 3 === 0 ? '#fbbf24' : (i % 3 === 1 ? '#ffd700' : '#818cf8'),
      opacity: 1,
      fade: Math.random() * 0.018 + 0.012
    });
  }

  const animate = () => {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    let active = false;

    particles.forEach(p => {
      if (p.opacity > 0) {
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.06; // gravity
        p.opacity -= p.fade;
        
        ctx.fillStyle = p.color;
        ctx.globalAlpha = p.opacity;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();
        active = true;
      }
    });

    if (active) {
      requestAnimationFrame(animate);
    } else {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
    }
  };

  animate();
};

onMounted(() => {
  const prevCompletedStr = localStorage.getItem('previous_completed_tasks');
  const prevCompleted = prevCompletedStr ? parseInt(prevCompletedStr) : 0;
  
  if (props.completedTasks > prevCompleted) {
    // New task finished! Fire a delayed sparkle burst on completed tasks to celebrate
    setTimeout(() => {
      props.checklist.forEach((item, index) => {
        if (item.completed) {
          setTimeout(() => triggerGlitterBurst(index), index * 250);
        }
      });
    }, 600);
  } else {
    // Normal entrance, just trigger light sparkles on active/completed stars
    setTimeout(() => {
      props.checklist.forEach((item, index) => {
        if (item.completed) {
          triggerGlitterBurst(index);
        }
      });
    }, 1000);
  }
  
  localStorage.setItem('previous_completed_tasks', props.completedTasks.toString());
});

watch(() => props.completedTasks, (newVal, oldVal) => {
  if (oldVal !== undefined && newVal > oldVal) {
    // Actively trigger celebrate burst when completedTasks increases in runtime
    props.checklist.forEach((item, index) => {
      if (item.completed) {
        setTimeout(() => triggerGlitterBurst(index), index * 200);
      }
    });
    localStorage.setItem('previous_completed_tasks', newVal.toString());
  }
});
</script>

<style scoped>
/* Starry Background */
.bg-stars {
  background-image: 
    radial-gradient(1px 1px at 40px 30px, #ffffff, transparent),
    radial-gradient(1.5px 1.5px at 150px 80px, #ffd700, transparent),
    radial-gradient(1px 1px at 320px 40px, #ffffff, transparent),
    radial-gradient(2.2px 2.2px at 480px 140px, #ffd700, transparent),
    radial-gradient(1px 1px at 620px 70px, #ffffff, transparent),
    radial-gradient(1.5px 1.5px at 740px 110px, #ffd700, transparent),
    radial-gradient(1.2px 1.2px at 220px 150px, #818cf8, transparent),
    radial-gradient(1px 1px at 580px 25px, #818cf8, transparent);
  background-size: 100% 100%;
}

/* Constellation Animation */
@keyframes dash {
  0% {
    stroke-dashoffset: 40;
  }
  100% {
    stroke-dashoffset: 0;
  }
}
.animate-dash {
  animation: dash 1.8s linear infinite;
  stroke: url(#line-glow);
  filter: drop-shadow(0 0 8px rgba(251, 191, 36, 0.85)) drop-shadow(0 0 3px rgba(245, 158, 11, 0.5));
}

@keyframes glitter-loop {
  0%, 100% {
    transform: scale(1);
    filter: drop-shadow(0 0 8px rgba(251, 191, 36, 0.8));
  }
  50% {
    transform: scale(1.15);
    filter: drop-shadow(0 0 16px rgba(251, 191, 36, 1.0)) drop-shadow(0 0 4px #ffffff);
  }
}
.completed-star {
  animation: glitter-loop 3s ease-in-out infinite;
  transform-origin: center;
  transform-box: fill-box;
}

.font-symbols {
  font-family: 'Material Symbols Outlined';
}

/* Custom Scrollbar */
.scrollbar-thin::-webkit-scrollbar {
  height: 6px;
}
.scrollbar-thin::-webkit-scrollbar-track {
  background: rgba(255, 255, 255, 0.02);
  border-radius: 99px;
}
.scrollbar-thin::-webkit-scrollbar-thumb {
  background: rgba(255, 255, 255, 0.12);
  border-radius: 99px;
}
.scrollbar-thin::-webkit-scrollbar-thumb:hover {
  background: rgba(255, 255, 255, 0.2);
}

/* Material Click Ripple Effect */
.btn-ripple {
  position: relative;
  overflow: hidden;
}
.btn-ripple::after {
  content: '';
  position: absolute;
  top: 50%;
  left: 50%;
  width: 0;
  height: 0;
  background: rgba(255, 255, 255, 0.25);
  border-radius: 50%;
  transform: translate(-50%, -50%);
  transition: width 0.4s ease-out, height 0.4s ease-out;
}
.btn-ripple:active::after {
  width: 250px;
  height: 250px;
}
</style>
