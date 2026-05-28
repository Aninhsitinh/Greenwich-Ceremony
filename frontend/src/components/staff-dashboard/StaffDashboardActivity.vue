<template>
  <div class="space-y-6">
    <div class="grid grid-cols-1 lg:grid-cols-3 gap-6">
      <!-- Quick Actions (Command Panel Keys) -->
      <div class="lg:col-span-1">
        <div class="relative overflow-hidden rounded-3xl border border-slate-200/60 dark:border-white/5 bg-white dark:bg-slate-900/40 backdrop-blur-xl p-6 shadow-md hover:shadow-lg transition-all duration-300 h-full flex flex-col">
          <div class="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-amber-500 to-indigo-500"></div>
          
          <h2 class="text-lg font-black text-slate-800 dark:text-white mb-6 flex items-center gap-2">
            <span class="material-symbols-outlined text-indigo-500 animate-pulse">bolt</span>
            {{ $t('student.quick_actions') }}
          </h2>
          
          <div class="space-y-3 flex-1 overflow-y-auto pr-1">
            <router-link
              v-for="action in quickActions"
              :key="action.path"
              :to="action.path"
              class="block group"
            >
              <div 
                class="flex items-center gap-4 p-4 rounded-2xl border transition-all duration-200 press-feedback"
                :class="action.variant === 'primary' 
                  ? 'bg-gradient-to-br from-indigo-500 to-indigo-650 text-white border-indigo-400/30 shadow-lg shadow-indigo-500/25 hover:scale-[1.01] hover:brightness-105' 
                  : 'bg-slate-50/50 dark:bg-slate-950/20 border-slate-200/60 dark:border-white/5 hover:border-indigo-500/30 hover:bg-slate-50 dark:hover:bg-slate-900 text-slate-800 dark:text-white'"
              >
                <div 
                  class="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 shadow-inner"
                  :class="action.variant === 'primary' ? 'bg-white/10' : 'bg-slate-100 dark:bg-slate-800/80'"
                >
                  <span 
                    class="material-symbols-outlined text-xl" 
                    :class="action.variant === 'primary' ? 'text-white' : 'text-slate-700 dark:text-indigo-400'"
                  >
                    {{ action.icon }}
                  </span>
                </div>
                
                <div class="flex-1 min-w-0">
                  <p class="font-black text-sm truncate tracking-tight">
                    {{ action.label }}
                  </p>
                  <p class="text-[10px] truncate" :class="action.variant === 'primary' ? 'text-white/70' : 'text-slate-400'">
                    {{ action.description || 'Access utility' }}
                  </p>
                </div>
                
                <span class="material-symbols-outlined text-sm opacity-50 group-hover:translate-x-1 transition-transform flex-shrink-0">
                  arrow_forward
                </span>
              </div>
            </router-link>
          </div>
        </div>
      </div>

      <!-- Recent Activity Feed (Operational Timeline) -->
      <div class="lg:col-span-2">
        <div class="relative overflow-hidden rounded-3xl border border-slate-200/60 dark:border-white/5 bg-white dark:bg-slate-900/40 backdrop-blur-xl p-6 shadow-md hover:shadow-lg transition-all duration-300 h-full flex flex-col">
          <div class="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-purple-500 to-pink-500"></div>
          
          <div class="flex items-center justify-between mb-6">
            <h2 class="text-lg font-black text-slate-800 dark:text-white flex items-center gap-2">
              <span class="material-symbols-outlined text-purple-500">pending_actions</span>
              {{ $t('staff.dashboard_view.recent_operational_log') }}
            </h2>
            <button class="text-xs font-black uppercase tracking-wider text-slate-400 hover:text-indigo-500 transition-colors">
              {{ $t('staff.dashboard_view.refresh_feed') }}
            </button>
          </div>
          
          <div class="space-y-4 max-h-[360px] overflow-y-auto custom-scrollbar relative pr-2">
            <!-- Connecting vertical timeline line -->
            <div v-if="!loading && recentActivity.length > 0" class="absolute left-7 top-4 bottom-4 w-[2px] bg-slate-100 dark:bg-slate-800/80 -z-10"></div>
            
            <template v-if="loading">
              <div v-for="i in 4" :key="i" class="flex items-start gap-4 p-4 rounded-2xl border border-slate-100 dark:border-white/5">
                 <SkeletonLoader width="40px" height="40px" variant="circle" />
                 <div class="flex-1 space-y-2">
                   <SkeletonLoader width="30%" height="16px" />
                   <SkeletonLoader width="60%" height="12px" />
                 </div>
              </div>
            </template>
            
            <template v-else>
              <div 
                v-for="activity in recentActivity" 
                :key="activity.id"
                class="flex items-start gap-4 p-4 rounded-2xl border border-slate-100/50 dark:border-white/5 hover:bg-slate-50/50 dark:hover:bg-slate-950/40 bg-white dark:bg-slate-900/30 transition-all hover:scale-[1.005] relative z-10"
              >
                <!-- Node badge indicator -->
                <div class="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 text-white shadow-md" :class="activity.iconBgClass">
                  <span class="material-symbols-outlined text-lg">{{ activity.icon }}</span>
                </div>
                
                <div class="flex-1 min-w-0">
                  <div class="flex flex-wrap items-center justify-between gap-2">
                    <p class="font-black text-slate-800 dark:text-slate-100 text-sm tracking-tight">
                      {{ activity.title }}
                    </p>
                    <span class="px-2 py-0.5 rounded text-[8px] font-black uppercase tracking-wider shadow-sm" :class="activity.badge.class">
                      {{ activity.badge.text }}
                    </span>
                  </div>
                  <p class="text-xs text-slate-500 dark:text-slate-400 mt-1 font-mono font-medium">{{ activity.description }}</p>
                  <div class="flex items-center gap-1 mt-2 text-[10px] text-slate-400 font-bold font-mono">
                    <span class="material-symbols-outlined text-xs">schedule</span>
                    {{ activity.time }}
                  </div>
                </div>
              </div>
              
              <div v-if="recentActivity.length === 0" class="text-center py-12 space-y-3">
                 <span class="material-symbols-outlined text-4xl text-slate-300 dark:text-slate-700">hourglass_empty</span>
                 <p class="text-slate-400 text-xs font-black uppercase tracking-widest">{{ $t('staff.dashboard_view.no_recent_logs') }}</p>
              </div>
            </template>
          </div>
        </div>
      </div>
    </div>

    <!-- Scan Stats (Futuristic Sci-Fi HUD Panel) -->
    <div v-if="scanStats.total > 0" class="relative overflow-hidden rounded-3xl border border-slate-800 bg-slate-950 dark:bg-black/90 p-6 sm:p-8 shadow-[0_20px_40px_rgba(0,0,0,0.4)] text-white">
      <!-- Ambient background grid and sweep -->
      <div class="absolute inset-0 opacity-5 bg-[radial-gradient(#10b981_1px,transparent_1px)] [background-size:16px_16px]"></div>
      <div class="absolute -left-12 -top-12 w-64 h-64 bg-emerald-500/10 rounded-full blur-[80px] pointer-events-none animate-pulse"></div>

      <div class="flex flex-col md:flex-row md:items-center justify-between gap-8 relative z-10">
        <div class="space-y-6">
          <div>
            <div class="inline-flex items-center gap-2 px-3 py-1 bg-emerald-500/10 border border-emerald-500/20 rounded-full mb-3">
              <span class="w-1.5 h-1.5 bg-emerald-400 rounded-full animate-ping"></span>
              <span class="text-[9px] font-black uppercase tracking-[0.25em] text-emerald-300">{{ $t('staff.dashboard_view.live_verification_terminal') }}</span>
            </div>
            <h3 class="text-xl font-black tracking-tight uppercase">{{ $t('staff.dashboard_view.todays_live_hud') }}</h3>
          </div>
          
          <div class="flex items-center gap-8 md:gap-12 flex-wrap">
            <div class="space-y-1">
              <p class="text-4xl font-black text-emerald-400 font-mono tracking-tighter">{{ scanStats.valid }}</p>
              <p class="text-[9px] text-slate-500 font-black uppercase tracking-widest">{{ $t('staff.dashboard_view.valid_entry_passes') }}</p>
            </div>
            <div class="hidden sm:block w-px h-12 bg-slate-800"></div>
            <div class="space-y-1">
              <p class="text-4xl font-black text-rose-500 font-mono tracking-tighter">{{ scanStats.invalid }}</p>
              <p class="text-[9px] text-slate-500 font-black uppercase tracking-widest">{{ $t('staff.dashboard_view.invalid_attempts') }}</p>
            </div>
            <div class="hidden sm:block w-px h-12 bg-slate-800"></div>
            <div class="space-y-1">
              <p class="text-4xl font-black text-slate-100 font-mono tracking-tighter">{{ scanStats.total }}</p>
              <p class="text-[9px] text-slate-500 font-black uppercase tracking-widest">{{ $t('staff.dashboard_view.total_checks_today') }}</p>
            </div>
          </div>
        </div>
        
        <!-- Interactive HUD Ring Graphic showing Success Rate -->
        <div class="shrink-0 flex items-center gap-5 p-4 rounded-2xl bg-white/[0.02] border border-white/5 backdrop-blur-md">
          <div class="relative w-20 h-20 flex items-center justify-center">
            <!-- SVG Progress ring -->
            <svg class="w-full h-full transform -rotate-90" viewBox="0 0 36 36">
              <path
                class="text-slate-800"
                stroke-width="3"
                stroke="currentColor"
                fill="none"
                d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
              />
              <path
                class="text-emerald-400"
                stroke-width="3.5"
                stroke-dasharray="100"
                :stroke-dashoffset="100 - Math.round((scanStats.valid / scanStats.total) * 100)"
                stroke-linecap="round"
                stroke="currentColor"
                fill="none"
                d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
              />
            </svg>
            <div class="absolute text-center">
              <p class="text-lg font-black font-mono leading-none">{{ Math.round((scanStats.valid / scanStats.total) * 100) }}%</p>
            </div>
          </div>
          <div>
            <p class="text-xs font-black uppercase tracking-wider text-slate-200">{{ $t('staff.dashboard_view.terminal_integrity') }}</p>
            <p class="text-[10px] text-slate-400 font-bold uppercase tracking-tight mt-0.5">{{ $t('staff.dashboard_view.ticket_auth_rate') }}</p>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import SkeletonLoader from '@/components/common/SkeletonLoader.vue';

defineProps({
  loading: {
    type: Boolean,
    required: true
  },
  quickActions: {
    type: Array,
    required: true
  },
  recentActivity: {
    type: Array,
    required: true
  },
  scanStats: {
    type: Object,
    required: true
  }
});
</script>

<style scoped>
.custom-scrollbar::-webkit-scrollbar {
  width: 5px;
}
.custom-scrollbar::-webkit-scrollbar-track {
  background: rgba(0, 0, 0, 0.02);
  border-radius: 99px;
}
.custom-scrollbar::-webkit-scrollbar-thumb {
  background: rgba(148, 163, 184, 0.2);
  border-radius: 99px;
}
.custom-scrollbar::-webkit-scrollbar-thumb:hover {
  background: rgba(148, 163, 184, 0.4);
}
</style>

