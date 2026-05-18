<template>
  <ResponsiveLayout
    :navigation="navigation"
    :bottom-navigation="bottomNavigation"
    :page-title="'Ceremony Analytics'"
  >
    <div class="w-full max-w-7xl mx-auto px-4 py-8 space-y-8 min-h-screen bg-transparent pb-24">
      
      <!-- Global SVG Filters definition for Neon Glow -->
      <svg class="absolute w-0 h-0" width="0" height="0">
        <defs>
          <filter id="glow-indigo" x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur stdDeviation="6" result="blur" />
            <feComposite in="SourceGraphic" in2="blur" operator="over" />
          </filter>
          <filter id="glow-cyan" x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur stdDeviation="6" result="blur" />
            <feComposite in="SourceGraphic" in2="blur" operator="over" />
          </filter>
          <filter id="glow-emerald" x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur stdDeviation="6" result="blur" />
            <feComposite in="SourceGraphic" in2="blur" operator="over" />
          </filter>
          <filter id="glow-rose" x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur stdDeviation="6" result="blur" />
            <feComposite in="SourceGraphic" in2="blur" operator="over" />
          </filter>
        </defs>
      </svg>

      <!-- Ultra Modern Header -->
      <div class="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <h1 class="text-4xl font-black text-slate-900 dark:text-white tracking-tight leading-none mb-2">
            Ceremony Insight
          </h1>
          <p class="text-slate-500 dark:text-slate-400 font-medium text-sm">
            Real-time visual metrics, interactive logs and graduation statistics
          </p>
        </div>
        <div class="flex items-center gap-3">
          <button 
            @click="loadData" 
            :disabled="loading"
            class="flex items-center gap-2 px-5 py-3 rounded-2xl bg-white/40 dark:bg-white/5 border border-slate-200/50 dark:border-white/10 backdrop-blur-xl hover:bg-slate-100 dark:hover:bg-white/10 text-slate-800 dark:text-white font-bold text-sm transition-all shadow-sm active:scale-[0.98] disabled:opacity-50"
          >
            <span :class="['material-symbols-outlined text-sm', loading && 'animate-spin']">refresh</span>
            Refresh Intelligence
          </button>
        </div>
      </div>

      <!-- Quick Stats Grid (Premium Glowing Cards) -->
      <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <div 
          v-for="stat in quickStats" 
          :key="stat.label" 
          class="relative overflow-hidden group rounded-3xl p-6 bg-white/40 dark:bg-slate-900/40 backdrop-blur-xl border border-white/20 dark:border-white/5 shadow-xl hover:shadow-2xl transition-all duration-300 hover:-translate-y-1.5"
        >
          <div class="flex items-center justify-between mb-4">
            <div :class="`w-12 h-12 rounded-2xl ${stat.color} flex items-center justify-center text-white shadow-lg`">
              <span class="material-symbols-outlined text-2xl">{{ stat.icon }}</span>
            </div>
            <span class="text-[10px] font-black uppercase tracking-widest text-slate-400 dark:text-slate-500 bg-slate-100 dark:bg-white/5 px-2.5 py-1 rounded-full">{{ stat.trend }}</span>
          </div>
          <p class="text-4xl font-black text-slate-900 dark:text-white tracking-tight mb-1">
            {{ stat.value }}
          </p>
          <p class="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-widest">
            {{ stat.label }}
          </p>
        </div>
      </div>

      <!-- Main Visualizations Grid -->
      <div class="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        <!-- Radial Gauge: Real-time Check-in Status -->
        <div class="lg:col-span-1 flex flex-col justify-between rounded-3xl p-6 bg-white/40 dark:bg-slate-900/40 backdrop-blur-xl border border-white/20 dark:border-white/5 shadow-xl">
          <div>
            <h3 class="text-lg font-black text-slate-900 dark:text-white tracking-tight mb-1">Check-in Status</h3>
            <p class="text-xs font-medium text-slate-500 dark:text-slate-400 mb-6">Proportion of scanned entry ticket arrivals</p>
          </div>
          
          <div v-if="loading" class="h-64 flex items-center justify-center">
            <div class="w-10 h-10 border-4 border-indigo-500/20 border-t-indigo-500 rounded-full animate-spin"></div>
          </div>
          <div v-else class="relative flex flex-col items-center justify-center py-4">
            <!-- Semicircle SVG Gauge -->
            <svg class="w-60 h-60 transform -rotate-90 filter drop-shadow-[0_0_15px_rgba(99,102,241,0.2)]" viewBox="0 0 120 120">
              <circle
                cx="60"
                cy="60"
                r="50"
                fill="none"
                stroke="currentColor"
                class="text-slate-100 dark:text-slate-800"
                stroke-width="8"
                stroke-dasharray="235.6 314"
                stroke-dashoffset="0"
                stroke-linecap="round"
                transform="rotate(135, 60, 60)"
              />
              <circle
                cx="60"
                cy="60"
                r="50"
                fill="none"
                stroke="url(#radialGradient)"
                stroke-width="10"
                :stroke-dasharray="235.6"
                :stroke-dashoffset="radialOffset"
                stroke-linecap="round"
                filter="url(#glow-indigo)"
                class="transition-all duration-1000 ease-out"
                transform="rotate(135, 60, 60)"
              />
              <!-- Define Gradients -->
              <defs>
                <linearGradient id="radialGradient" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stop-color="#6366f1" />
                  <stop offset="100%" stop-color="#ec4899" />
                </linearGradient>
              </defs>
            </svg>
            
            <!-- Floating Text in Middle -->
            <div class="absolute inset-0 flex flex-col items-center justify-center mt-[-20px]">
              <span class="text-4xl font-black text-slate-900 dark:text-white tracking-tighter">
                {{ checkInPercentage }}%
              </span>
              <span class="text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest mt-1">
                {{ confirmedCheckins }} / {{ totalCheckins }} ARRIVED
              </span>
            </div>
            
            <div class="w-full flex items-center justify-between border-t border-slate-200/50 dark:border-white/5 pt-5 mt-4 text-center">
              <div class="flex-1">
                <p class="text-xs text-slate-400 dark:text-slate-500 font-bold uppercase tracking-widest mb-0.5">Absent</p>
                <p class="text-lg font-black text-slate-700 dark:text-slate-300">
                  {{ totalCheckins - confirmedCheckins }}
                </p>
              </div>
              <div class="w-px h-8 bg-slate-200 dark:bg-white/5"></div>
              <div class="flex-1">
                <p class="text-xs text-slate-400 dark:text-slate-500 font-bold uppercase tracking-widest mb-0.5">Target</p>
                <p class="text-lg font-black text-slate-700 dark:text-slate-300">
                  {{ totalCheckins }}
                </p>
              </div>
            </div>
          </div>
        </div>

        <!-- Registration Growth (Spline Area SVG Curve) -->
        <div class="lg:col-span-2 flex flex-col justify-between rounded-3xl p-6 bg-white/40 dark:bg-slate-900/40 backdrop-blur-xl border border-white/20 dark:border-white/5 shadow-xl">
          <div>
            <h3 class="text-lg font-black text-slate-900 dark:text-white tracking-tight mb-1">Registration Growth</h3>
            <p class="text-xs font-medium text-slate-500 dark:text-slate-400 mb-6">Chronological registration frequency timeline</p>
          </div>

          <div v-if="loading" class="h-64 flex items-center justify-center">
            <div class="w-10 h-10 border-4 border-cyan-500/20 border-t-cyan-500 rounded-full animate-spin"></div>
          </div>
          <div v-else class="relative w-full py-2">
            <!-- Smooth Interactive SVG Curve -->
            <svg 
              class="w-full h-56 overflow-visible filter drop-shadow-[0_0_10px_rgba(6,182,212,0.15)]"
              viewBox="0 0 500 200" 
              preserveAspectRatio="none"
              @mouseleave="hoveredPoint = null"
            >
              <defs>
                <linearGradient id="areaGradient" x1="0%" y1="0%" x2="0%" y2="100%">
                  <stop offset="0%" stop-color="#06b6d4" stop-opacity="0.4" />
                  <stop offset="100%" stop-color="#06b6d4" stop-opacity="0.0" />
                </linearGradient>
                <linearGradient id="lineGradient" x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stop-color="#06b6d4" />
                  <stop offset="50%" stop-color="#3b82f6" />
                  <stop offset="100%" stop-color="#6366f1" />
                </linearGradient>
              </defs>

              <!-- Grid Horizontal Lines -->
              <line x1="40" y1="20" x2="480" y2="20" stroke="currentColor" class="text-slate-200/50 dark:text-white/5" stroke-width="1" stroke-dasharray="4" />
              <line x1="40" y1="70" x2="480" y2="70" stroke="currentColor" class="text-slate-200/50 dark:text-white/5" stroke-width="1" stroke-dasharray="4" />
              <line x1="40" y1="120" x2="480" y2="120" stroke="currentColor" class="text-slate-200/50 dark:text-white/5" stroke-width="1" stroke-dasharray="4" />
              <line x1="40" y1="170" x2="480" y2="170" stroke="currentColor" class="text-slate-200/50 dark:text-white/5" stroke-width="1" stroke-linecap="round" />

              <!-- Area under line -->
              <path :d="areaPath" fill="url(#areaGradient)" class="transition-all duration-1000 ease-out" />

              <!-- Main Spline Path Line -->
              <path 
                :d="splinePath" 
                fill="none" 
                stroke="url(#lineGradient)" 
                stroke-width="4.5" 
                stroke-linecap="round"
                filter="url(#glow-cyan)"
                class="transition-all duration-1000 ease-out"
              />

              <!-- Highlight Dots & Hover Targets -->
              <g v-for="(p, i) in splineCoordinates" :key="i">
                <circle 
                  :cx="p.x" 
                  :cy="p.y" 
                  r="6" 
                  fill="#06b6d4"
                  stroke="white"
                  stroke-width="2.5"
                  class="transition-all duration-300 drop-shadow-[0_2px_5px_rgba(0,0,0,0.2)] cursor-pointer"
                  :class="hoveredPoint?.index === i ? 'scale-150 r-[9]' : ''"
                  @mouseenter="hoveredPoint = { ...p, index: i }"
                />
                
                <!-- Expanded hover target zone -->
                <circle 
                  :cx="p.x" 
                  :cy="p.y" 
                  r="24" 
                  fill="transparent"
                  class="cursor-pointer"
                  @mouseenter="hoveredPoint = { ...p, index: i }"
                />
              </g>
            </svg>

            <!-- Floating Elegant Tooltip inside chart -->
            <Transition name="fade-fast">
              <div 
                v-if="hoveredPoint" 
                class="absolute z-30 pointer-events-none rounded-xl p-3 bg-white/95 dark:bg-slate-950/95 border border-slate-200 dark:border-white/10 shadow-2xl backdrop-blur-md flex flex-col gap-0.5 text-left transform -translate-x-1/2 -translate-y-full"
                :style="{ left: `${(hoveredPoint.x / 500) * 100}%`, top: `${(hoveredPoint.y / 200) * 100 - 10}%` }"
              >
                <span class="text-[9px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest">
                  {{ hoveredPoint.label }}
                </span>
                <span class="text-sm font-black text-slate-900 dark:text-white">
                  {{ hoveredPoint.value }} Registrations
                </span>
              </div>
            </Transition>
            
            <!-- Dates labels row -->
            <div class="flex items-center justify-between px-[35px] mt-2">
              <span 
                v-for="(p, i) in splineCoordinates" 
                :key="i"
                class="text-[10px] font-black tracking-wider uppercase"
                :class="hoveredPoint?.index === i ? 'text-indigo-600 dark:text-indigo-400' : 'text-slate-400 dark:text-slate-500'"
              >
                {{ p.label }}
              </span>
            </div>
          </div>
        </div>

      </div>

      <!-- Secondary Operation Grid -->
      <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        <!-- Major Distribution (Interactive Segmented Donut SVG Chart) -->
        <div class="rounded-3xl p-6 bg-white/40 dark:bg-slate-900/40 backdrop-blur-xl border border-white/20 dark:border-white/5 shadow-xl flex flex-col justify-between">
          <div>
            <h3 class="text-lg font-black text-slate-900 dark:text-white tracking-tight mb-1">Major Distribution</h3>
            <p class="text-xs font-medium text-slate-500 dark:text-slate-400 mb-6">Visual breakdown of registered academic courses</p>
          </div>

          <div v-if="loading" class="h-64 flex items-center justify-center">
            <div class="w-10 h-10 border-4 border-violet-500/20 border-t-violet-500 rounded-full animate-spin"></div>
          </div>
          <div v-else class="flex flex-col sm:flex-row items-center gap-8 py-4">
            
            <!-- SVG Segmented Donut -->
            <div class="relative w-44 h-44 flex-shrink-0 filter drop-shadow-[0_5px_15px_rgba(0,0,0,0.1)]">
              <svg class="w-full h-full transform -rotate-90" viewBox="0 0 160 160">
                <circle
                  cx="80"
                  cy="80"
                  r="60"
                  fill="none"
                  stroke="currentColor"
                  class="text-slate-100 dark:text-slate-800"
                  stroke-width="12"
                />
                
                <!-- Draw Segment Arc paths -->
                <circle
                  v-for="(seg, i) in donutSegments"
                  :key="i"
                  cx="80"
                  cy="80"
                  r="60"
                  fill="none"
                  :stroke="seg.color"
                  :stroke-width="hoveredSegment === i ? 18 : 12"
                  :stroke-dasharray="seg.strokeDasharray"
                  :stroke-dashoffset="seg.strokeDashoffset"
                  class="transition-all duration-500 ease-out cursor-pointer"
                  @mouseenter="hoveredSegment = i"
                  @mouseleave="hoveredSegment = null"
                />
              </svg>
              
              <!-- Core Overlay Text -->
              <div class="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                <span class="text-3xl font-black text-slate-900 dark:text-white tracking-tighter">
                  {{ activeSegment?.value || totalMajorsCount }}
                </span>
                <span class="text-[9px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest mt-0.5">
                  {{ activeSegment?.label || 'Total Majors' }}
                </span>
              </div>
            </div>

            <!-- Legend Grid -->
            <div class="flex-1 w-full space-y-3">
              <div 
                v-for="(seg, i) in donutSegments" 
                :key="i"
                class="flex items-center justify-between p-2 rounded-xl border border-transparent transition-all duration-300"
                :class="hoveredSegment === i ? 'bg-white/80 dark:bg-white/5 border-slate-200/50 dark:border-white/10 scale-[1.03]' : ''"
                @mouseenter="hoveredSegment = i"
                @mouseleave="hoveredSegment = null"
              >
                <div class="flex items-center gap-3 min-w-0">
                  <div class="w-3.5 h-3.5 rounded-lg flex-shrink-0" :style="{ backgroundColor: seg.color }"></div>
                  <span class="text-xs font-bold text-slate-700 dark:text-slate-300 truncate tracking-wide">
                    {{ seg.label }}
                  </span>
                </div>
                <div class="flex items-center gap-2">
                  <span class="text-xs font-black text-slate-900 dark:text-white">
                    {{ seg.value }}
                  </span>
                  <span class="text-[10px] text-slate-400 dark:text-slate-500 font-bold">
                    ({{ seg.percent }}%)
                  </span>
                </div>
              </div>
            </div>

          </div>
        </div>

        <!-- Gown Size Distribution (Horizontal Glowing Stacked Rows) -->
        <div class="rounded-3xl p-6 bg-white/40 dark:bg-slate-900/40 backdrop-blur-xl border border-white/20 dark:border-white/5 shadow-xl flex flex-col justify-between">
          <div>
            <h3 class="text-lg font-black text-slate-900 dark:text-white tracking-tight mb-1">Gown Size Distribution</h3>
            <p class="text-xs font-medium text-slate-500 dark:text-slate-400 mb-6">Stock preps and inventory size distribution</p>
          </div>

          <div v-if="loading" class="h-64 flex items-center justify-center">
            <div class="w-10 h-10 border-4 border-rose-500/20 border-t-rose-500 rounded-full animate-spin"></div>
          </div>
          <div v-else class="space-y-4 py-2">
            <div 
              v-for="size in sortedSizeDistribution" 
              :key="size.size"
              class="space-y-2 group"
            >
              <div class="flex items-center justify-between text-xs">
                <div class="flex items-center gap-2">
                  <span class="w-8 font-black text-slate-900 dark:text-white text-left tracking-wider">
                    {{ size.size }}
                  </span>
                  <span class="px-2 py-0.5 bg-slate-100 dark:bg-white/5 rounded-md font-bold text-[10px] text-slate-400 dark:text-slate-500 uppercase">
                    Size Tag
                  </span>
                </div>
                <div class="flex items-center gap-2 font-mono">
                  <span class="font-black text-slate-800 dark:text-white">{{ size.count }} gowns</span>
                  <span class="text-slate-400 dark:text-slate-500">({{ size.percent }}%)</span>
                </div>
              </div>
              
              <!-- Interactive Progress Track -->
              <div class="h-3.5 w-full bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden relative border border-slate-200/20 dark:border-white/5">
                <div 
                  class="h-full rounded-full bg-gradient-to-r from-rose-500 via-pink-500 to-violet-500 transition-all duration-1000 ease-out filter group-hover:brightness-110"
                  :style="{ width: `${size.percent}%` }"
                ></div>
                
                <!-- Subtle grid dot divider -->
                <div class="absolute inset-0 flex justify-between pointer-events-none px-4">
                  <div class="w-1 h-full bg-white/20 dark:bg-black/10"></div>
                  <div class="w-1 h-full bg-white/20 dark:bg-black/10"></div>
                  <div class="w-1 h-full bg-white/20 dark:bg-black/10"></div>
                </div>
              </div>
            </div>

            <!-- Empty State for Size Distribution -->
            <div v-if="!sortedSizeDistribution.length" class="text-center py-10">
              <span class="material-symbols-outlined text-4xl text-slate-300 dark:text-slate-600 mb-2">inventory_2</span>
              <p class="text-xs text-slate-500 font-medium">No gown orders recorded yet</p>
            </div>
          </div>
        </div>

      </div>

    </div>
  </ResponsiveLayout>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue';
import { useI18n } from 'vue-i18n';
import ResponsiveLayout from '@/components/common/ResponsiveLayout.vue';
import api from '@/services/api';

const { t } = useI18n();
const loading = ref(true);
const statsData = ref(null);

const searchQuery = ref('');
const hoveredPoint = ref(null);
const hoveredSegment = ref(null);

const navigation = computed(() => [
  { path: '/staff', icon: 'dashboard', label: t('staff.nav_dashboard') },
  { path: '/staff/analytics', icon: 'analytics', label: 'Analytics' },
  { path: '/staff/qr-scanner', icon: 'qr_code_scanner', label: t('staff.nav_qr') },
  { path: '/staff/gown-collection', icon: 'checkroom', label: t('staff.nav_gown') },
  { path: '/staff/finance', icon: 'payments', label: 'Finance' },
  { path: '/staff/student-list', icon: 'group', label: t('staff.nav_students') },
  { path: '/staff/monitor', icon: 'monitor_heart', label: 'Monitor' },
  { path: '/staff/settings', icon: 'settings', label: t('staff.nav_settings') }
]);

const bottomNavigation = computed(() => [
  { path: '/staff', icon: 'home', label: t('staff.nav_home') },
  { path: '/staff/analytics', icon: 'analytics', label: 'Analytics' },
  { path: '/staff/qr-scanner', icon: 'qr_code_scanner', label: t('staff.nav_scan') },
  { path: '/staff/finance', icon: 'payments', label: 'Refunds' }
]);

const quickStats = computed(() => {
  if (!statsData.value) return [];
  const { overview, gowns, payments } = statsData.value;
  return [
    { label: 'Total Registered', value: overview?.totalRegistrations || 0, icon: 'groups', color: 'bg-gradient-to-br from-indigo-500 to-blue-500', trend: 'Live' },
    { label: 'Gowns Collected', value: gowns?.totalCollected || 0, icon: 'checkroom', color: 'bg-gradient-to-br from-emerald-500 to-teal-500', trend: `${gowns?.collectionRate || 0}%` },
    { label: 'Refunds Processed', value: payments?.completedCount || 0, icon: 'payments', color: 'bg-gradient-to-br from-rose-500 to-pink-500', trend: 'Finance' },
    { label: 'Check-ins Today', value: overview?.confirmedRegistrations || 0, icon: 'verified_user', color: 'bg-gradient-to-br from-cyan-500 to-blue-500', trend: 'Check-in' }
  ];
});

// Real-time Check-in stats properties
const confirmedCheckins = computed(() => statsData.value?.overview?.confirmedRegistrations || 0);
const totalCheckins = computed(() => statsData.value?.overview?.totalRegistrations || 1);
const checkInPercentage = computed(() => statsData.value?.overview?.registrationRate || 0);

// Gauge circle stroke calculation khuyết góc
// Semicircle circumferences offset: total path is 235.6 (representing 75% of full 314 radius circle)
const radialOffset = computed(() => {
  const rate = checkInPercentage.value / 100;
  return 235.6 * (1 - rate);
});

// Gown Size Distribution sorted mapping
const sizeOrder = ['XS', 'S', 'M', 'L', 'XL', 'XXL', 'XXXL'];
const sortedSizeDistribution = computed(() => {
  if (!statsData.value?.gowns?.sizeDistribution) return [];
  const dist = statsData.value.gowns.sizeDistribution;
  const total = dist.reduce((sum, item) => sum + item.count, 0);
  
  return [...dist]
    .map(item => ({
      ...item,
      percent: total > 0 ? Math.round((item.count / total) * 100) : 0
    }))
    .sort((a, b) => {
      const idxA = sizeOrder.indexOf(a.size);
      const idxB = sizeOrder.indexOf(b.size);
      return (idxA === -1 ? 99 : idxA) - (idxB === -1 ? 99 : idxB);
    });
});

// Interactive Donut segment arcs calculations
const totalMajorsCount = computed(() => {
  if (!statsData.value?.charts?.majorsDistribution) return 0;
  return statsData.value.charts.majorsDistribution.reduce((sum, m) => sum + m.count, 0);
});

const donutSegments = computed(() => {
  if (!statsData.value?.charts?.majorsDistribution || totalMajorsCount.value === 0) return [];
  const dist = statsData.value.charts.majorsDistribution;
  const total = totalMajorsCount.value;
  const colors = ['#6366f1', '#06b6d4', '#10b981', '#f59e0b', '#ec4899', '#8b5cf6'];
  
  let accumulatedPercent = 0;
  const radius = 60;
  const circumference = 2 * Math.PI * radius; // ~376.99
  
  return dist.map((item, index) => {
    const percent = item.count / total;
    const strokeLength = percent * circumference;
    const strokeOffset = circumference - (accumulatedPercent * circumference);
    accumulatedPercent += percent;
    
    return {
      label: item.major || 'Other',
      value: item.count,
      percent: Math.round(percent * 100),
      strokeDasharray: `${strokeLength} ${circumference}`,
      strokeDashoffset: strokeOffset,
      color: colors[index % colors.length]
    };
  });
});

const activeSegment = computed(() => {
  if (hoveredSegment.value === null) return null;
  return donutSegments.value[hoveredSegment.value];
});

// Smooth Area Spline Chart math coordinates
const splineCoordinates = computed(() => {
  if (!statsData.value?.charts?.registrationTimeline) return [];
  const timeline = statsData.value.charts.registrationTimeline;
  const data = timeline.map(t => t.count).reverse();
  const maxVal = Math.max(...data, 8); // Minimum peak scale is 8
  
  const width = 500;
  const height = 200;
  const paddingLeft = 40;
  const paddingRight = 20;
  const paddingTop = 20;
  const paddingBottom = 30;
  
  const chartWidth = width - paddingLeft - paddingRight;
  const chartHeight = height - paddingTop - paddingBottom;
  
  return data.map((val, i) => {
    const x = paddingLeft + i * (chartWidth / (data.length - 1));
    const y = paddingTop + chartHeight - (val / maxVal) * chartHeight;
    const rawDate = timeline[timeline.length - 1 - i].date;
    const dateFormatted = rawDate.split('-').slice(1).join('/'); // MM/DD
    
    return { x, y, value: val, label: dateFormatted };
  });
});

const splinePath = computed(() => {
  const coords = splineCoordinates.value;
  if (coords.length === 0) return '';
  
  let path = `M ${coords[0].x} ${coords[0].y}`;
  for (let i = 0; i < coords.length - 1; i++) {
    const curr = coords[i];
    const next = coords[i + 1];
    
    // Smooth Bezier Curve computation points
    const cpX1 = curr.x + (next.x - curr.x) / 3;
    const cpY1 = curr.y;
    const cpX2 = curr.x + 2 * (next.x - curr.x) / 3;
    const cpY2 = next.y;
    
    path += ` C ${cpX1} ${cpY1}, ${cpX2} ${cpY2}, ${next.x} ${next.y}`;
  }
  return path;
});

const areaPath = computed(() => {
  const coords = splineCoordinates.value;
  if (coords.length === 0) return '';
  
  const yBottom = 170; // Coordinate base axis y line
  let path = splinePath.value;
  path += ` L ${coords[coords.length - 1].x} ${yBottom}`;
  path += ` L ${coords[0].x} ${yBottom} Z`;
  return path;
});

const loadData = async () => {
  loading.value = true;
  try {
    const response = await api.get('/staff/statistics');
    if (response.data.success) {
      statsData.value = response.data.data;
    }
  } catch (err) {
    console.error('Error loading analytics:', err);
  } finally {
    loading.value = false;
  }
};

onMounted(() => {
  loadData();
});
</script>

<style scoped>
.glass-card {
  @apply bg-white/40 dark:bg-slate-900/40 backdrop-blur-xl border border-white/20 dark:border-white/5 shadow-xl;
}

.transition-all {
  transition-property: all;
  transition-timing-function: cubic-bezier(0.4, 0, 0.2, 1);
}

.fade-fast-enter-active,
.fade-fast-leave-active {
  transition: opacity 0.2s ease, transform 0.2s ease;
}

.fade-fast-enter-from,
.fade-fast-leave-to {
  opacity: 0;
  transform: translate(-50%, -90%) scale(0.95);
}
</style>
