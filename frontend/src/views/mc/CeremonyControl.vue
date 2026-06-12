<template>
  <div class="w-full max-w-7xl mx-auto px-4 py-6 space-y-6 text-slate-100 min-h-screen bg-slate-950">
    <!-- Header with Cinematic Accents -->
    <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-slate-800/60 pb-5">
      <div>
        <h2 class="text-3xl font-black text-transparent bg-clip-text bg-gradient-to-r from-amber-400 via-orange-400 to-blue-400 tracking-tight">{{ $t('mc.console_title', 'Ceremony Control Console') }}</h2>
        <p class="text-slate-400 text-sm mt-1 flex items-center gap-1.5">
          <span class="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
          {{ $t('mc.live_sync', 'Live Sync • Bidirectional Queue Management') }}
        </p>
      </div>
      <div class="flex items-center gap-3 flex-wrap">
        <select v-model="filterMajor" @change="fetchQueue"
          class="bg-slate-900 border border-slate-800 text-slate-200 text-sm rounded-xl px-4 py-2 focus:outline-none focus:ring-2 focus:ring-amber-500/50">
          <option value="">{{ $t('mc.all_majors', 'All Majors') }}</option>
          <option v-for="m in majors" :key="m" :value="m">{{ m }}</option>
        </select>
        <button @click="sortQueueBySeat"
          class="px-4 py-2.5 bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-400 hover:to-orange-400 text-slate-950 text-xs font-black rounded-xl transition-all flex items-center gap-1.5 shadow-[0_0_20px_rgba(245,158,11,0.25)] active:scale-95 btn-ripple">
          <span class="material-symbols-outlined text-sm font-bold">sort_by_alpha</span>
          {{ $t('mc.sort_seats', 'Sort Seats') }}
        </button>
        <button @click="fetchQueue"
          class="p-2.5 bg-slate-900 hover:bg-slate-800 text-slate-200 rounded-xl transition-colors border border-slate-800 flex items-center justify-center btn-ripple">
          <span class="material-symbols-outlined text-lg">refresh</span>
        </button>
      </div>
    </div>

    <!-- On Stage Hero (Cinematic Spotlight Panel) -->
    <div v-if="onStageStudent"
      class="relative overflow-hidden bg-gradient-to-r from-slate-900 via-slate-900 to-indigo-950/40 rounded-3xl p-6 border border-amber-500/30 shadow-[0_0_50px_rgba(245,158,11,0.12)]">
      <!-- Decorative background glowing layers -->
      <div class="absolute top-0 right-0 w-80 h-80 bg-amber-500/10 rounded-full blur-[100px] pointer-events-none"></div>
      <div class="absolute bottom-0 left-0 w-80 h-80 bg-indigo-500/10 rounded-full blur-[100px] pointer-events-none"></div>
      
      <!-- Moving light streak -->
      <div class="absolute top-0 left-0 right-0 h-[1.5px] bg-gradient-to-r from-transparent via-amber-400/50 to-transparent animate-sweep"></div>
      
      <div class="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div class="flex items-center gap-5">
          <div class="w-20 h-20 bg-gradient-to-tr from-amber-400 to-orange-500 rounded-2xl flex items-center justify-center text-3xl font-black text-slate-950 shrink-0 ring-4 ring-amber-500/20 animate-pulse-slow">
            {{ onStageStudent.user?.fullName?.[0] || '?' }}
          </div>
          <div class="min-w-0 space-y-1.5">
            <div class="flex items-center gap-2 flex-wrap">
              <span class="px-3 py-1 bg-amber-500/20 border border-amber-400/30 text-amber-400 text-xs font-black rounded-full uppercase tracking-wider animate-pulse shadow-[0_0_15px_rgba(245,158,11,0.2)]">🎤 {{ $t('mc.on_stage', 'ON STAGE') }}</span>
              <span class="text-slate-400 font-mono text-xs">{{ $t('mc.queue_no', 'Queue #') }}{{ onStageStudent.queueNumber }}</span>
            </div>
            <h3 class="text-slate-100 text-2xl font-black truncate tracking-tight">{{ onStageStudent.user?.fullName }}</h3>
            <p class="text-amber-200/80 text-sm font-medium">{{ onStageStudent.major }} · Class of {{ onStageStudent.user?.classOf }}</p>
            
            <!-- Career Spotlight Badge -->
            <div v-if="onStageStudent.user?.jobPosition || onStageStudent.user?.jobCompany"
              class="mt-2 inline-flex items-center gap-2 px-3 py-1 bg-indigo-500/20 border border-indigo-400/30 rounded-full backdrop-blur-sm">
              <span class="text-indigo-300 text-xs font-bold">🌟 {{ $t('mc.spotlight', 'Spotlight:') }}</span>
              <span class="text-indigo-200 text-xs font-semibold">
                {{ [onStageStudent.user?.jobPosition, onStageStudent.user?.jobCompany].filter(Boolean).join(' · ') }}
              </span>
            </div>
            <p v-else class="text-slate-400 text-xs font-mono">
              {{ $t('mc.seat_assignment', 'Seat Assignment:') }} {{ onStageStudent.user?.seatBookings?.[0]?.seatNumber || 'N/A' }}
              · {{ $t('mc.called_at', 'Called at:') }} {{ formatTime(onStageStudent.callTime) }}
            </p>
          </div>
        </div>
        
        <button @click="updateStatus(onStageStudent, 'completed')"
          class="shrink-0 px-6 py-4 bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-400 hover:to-teal-500 text-slate-950 font-black rounded-2xl transition-all flex items-center justify-center gap-2 text-sm shadow-[0_0_20px_rgba(16,185,129,0.2)] active:scale-95 btn-ripple">
          <span class="material-symbols-outlined text-lg font-bold">task_alt</span>
          {{ $t('mc.complete_btn', 'Complete & Done') }}
        </button>
      </div>
    </div>

    <!-- No on-stage placeholder -->
    <div v-else class="relative overflow-hidden bg-slate-900/40 border border-slate-800 rounded-3xl p-12 text-center shadow-inner">
      <div class="absolute inset-0 bg-gradient-to-br from-indigo-500/5 to-amber-500/5"></div>
      <div class="relative z-10 space-y-3">
        <div class="relative inline-block">
          <div class="absolute -inset-4 bg-indigo-500/10 blur-xl rounded-full animate-pulse"></div>
          <span class="material-symbols-outlined text-7xl text-indigo-400/50 relative">theater_comedy</span>
        </div>
        <p class="text-slate-300 font-bold tracking-wide text-lg">{{ $t('mc.stage_vacant', 'Stage is currently vacant') }}</p>
        <p class="text-slate-500 text-xs max-w-md mx-auto">{{ $t('mc.stage_vacant_desc', 'Select a student from the "Ready" column below and click "Call" to summon them to the main presentation screen.') }}</p>
      </div>
    </div>

    <!-- 4-Column Queue Board with Glassmorphism Panels -->
    <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">

      <!-- Ready Column -->
      <div class="bg-slate-900/50 border border-orange-500/20 rounded-2xl flex flex-col shadow-xl backdrop-blur-md">
        <div class="flex items-center justify-between px-4 py-3.5 border-b border-orange-500/10 bg-gradient-to-r from-orange-500/5 to-transparent">
          <div class="flex items-center gap-2">
            <span class="w-2.5 h-2.5 bg-orange-400 rounded-full shadow-[0_0_8px_#f97316]"></span>
            <span class="text-slate-100 text-sm font-black uppercase tracking-wider">{{ $t('mc.ready', 'Ready') }}</span>
          </div>
          <span class="bg-orange-500/20 text-orange-400 text-xs px-2.5 py-0.5 rounded-full font-mono">{{ readyList.length }}</span>
        </div>
        <div class="flex-1 overflow-y-auto max-h-[420px] divide-y divide-slate-800/40 p-2 space-y-2">
          <div v-if="readyList.length === 0" class="text-center text-slate-500 text-xs py-12 italic">{{ $t('mc.no_ready', 'No students ready') }}</div>
          <draggable 
            v-else
            v-model="readyList" 
            group="readyQueue" 
            item-key="id" 
            @end="onQueueReorder"
            ghost-class="opacity-40"
          >
            <template #item="{ element: item }">
              <div class="p-3 bg-slate-950/60 border border-slate-800/80 rounded-xl cursor-grab active:cursor-grabbing hover:border-orange-500/30 transition-all hover:bg-slate-900/40">
                <div class="flex items-center gap-2 mb-1.5">
                  <span class="material-symbols-outlined text-slate-600 text-sm">drag_indicator</span>
                  <span class="text-orange-400 font-mono text-xs font-black">#{{ item.queueNumber }}</span>
                  <span class="text-slate-200 text-sm font-bold flex-1 truncate">{{ item.user?.fullName }}</span>
                </div>
                <p class="text-slate-500 text-xs mb-3 truncate ml-6">{{ item.major }} · {{ $t('mc.seat', 'Seat') }} {{ item.user?.seatBookings?.[0]?.seatNumber || 'N/A' }}</p>
                <div class="flex gap-2">
                  <button @click="updateStatus(item, 'on_stage')" :disabled="!!onStageStudent"
                    class="flex-1 py-2 bg-gradient-to-r from-orange-500 to-orange-600 hover:from-orange-400 hover:to-orange-500 disabled:opacity-30 disabled:cursor-not-allowed text-slate-950 text-xs font-black rounded-lg transition-all flex items-center justify-center gap-1 shadow-[0_0_10px_rgba(249,115,22,0.15)] btn-ripple">
                    <span class="material-symbols-outlined text-xs font-bold">mic</span> {{ $t('mc.call_btn', 'Call') }}
                  </button>
                  <button @click="updateStatus(item, 'holding')"
                    class="px-2.5 py-2 bg-slate-900 border border-slate-800 text-indigo-400 hover:bg-slate-800 rounded-lg transition-colors flex items-center justify-center btn-ripple"
                    title="Hold student">
                    <span class="material-symbols-outlined text-sm">pause_circle</span>
                  </button>
                </div>
              </div>
            </template>
          </draggable>
        </div>
      </div>

      <!-- Waiting Column -->
      <div class="bg-slate-900/50 border border-blue-500/20 rounded-2xl flex flex-col shadow-xl backdrop-blur-md">
        <div class="flex items-center justify-between px-4 py-3.5 border-b border-blue-500/10 bg-gradient-to-r from-blue-500/5 to-transparent">
          <div class="flex items-center gap-2">
            <span class="w-2.5 h-2.5 bg-blue-400 rounded-full shadow-[0_0_8px_#3b82f6]"></span>
            <span class="text-slate-100 text-sm font-black uppercase tracking-wider">{{ $t('mc.waiting', 'Waiting') }}</span>
          </div>
          <span class="bg-blue-500/20 text-blue-400 text-xs px-2.5 py-0.5 rounded-full font-mono">{{ waitingList.length }}</span>
        </div>
        <div class="flex-1 overflow-y-auto max-h-[420px] divide-y divide-slate-800/40 p-2 space-y-2">
          <div v-if="waitingList.length === 0" class="text-center text-slate-500 text-xs py-12 italic">{{ $t('mc.empty_queue', 'Queue is empty') }}</div>
          <draggable 
            v-else
            v-model="waitingList" 
            group="waitingQueue" 
            item-key="id" 
            @end="onQueueReorder"
            ghost-class="opacity-40"
          >
            <template #item="{ element: item }">
              <div class="p-3 bg-slate-950/60 border border-slate-800/80 rounded-xl cursor-grab active:cursor-grabbing hover:border-blue-500/30 transition-all hover:bg-slate-900/40">
                <div class="flex items-center gap-2 mb-1.5">
                  <span class="material-symbols-outlined text-slate-600 text-sm">drag_indicator</span>
                  <span class="text-blue-400 font-mono text-xs font-black">#{{ item.queueNumber }}</span>
                  <span class="text-slate-200 text-sm font-bold flex-1 truncate">{{ item.user?.fullName }}</span>
                </div>
                <p class="text-slate-500 text-xs mb-3 truncate ml-6">{{ item.major }} · {{ $t('mc.seat', 'Seat') }} {{ item.user?.seatBookings?.[0]?.seatNumber || 'N/A' }}</p>
                <div class="flex gap-2">
                  <button @click="updateStatus(item, 'ready')"
                    class="flex-1 py-2 bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-400 hover:to-blue-500 text-slate-950 text-xs font-black rounded-lg transition-colors flex items-center justify-center gap-1 btn-ripple">
                    <span class="material-symbols-outlined text-xs font-bold">notifications_active</span> {{ $t('mc.ready', 'Ready') }}
                  </button>
                  <button @click="updateStatus(item, 'holding')"
                    class="px-2.5 py-2 bg-slate-900 border border-slate-800 text-indigo-400 hover:bg-slate-800 rounded-lg transition-colors flex items-center justify-center btn-ripple"
                    title="Hold student">
                    <span class="material-symbols-outlined text-sm">pause_circle</span>
                  </button>
                </div>
              </div>
            </template>
          </draggable>
        </div>
      </div>

      <!-- Holding Column -->
      <div class="bg-slate-900/50 border border-purple-500/20 rounded-2xl flex flex-col shadow-xl backdrop-blur-md">
        <div class="flex items-center justify-between px-4 py-3.5 border-b border-purple-500/10 bg-gradient-to-r from-purple-500/5 to-transparent">
          <div class="flex items-center gap-2">
            <span class="w-2.5 h-2.5 bg-purple-400 rounded-full shadow-[0_0_8px_#a855f7]"></span>
            <span class="text-slate-100 text-sm font-black uppercase tracking-wider">{{ $t('mc.holding_room', 'Holding Room') }}</span>
          </div>
          <span class="bg-purple-500/20 text-purple-400 text-xs px-2.5 py-0.5 rounded-full font-mono">{{ holdingList.length }}</span>
        </div>
        <div class="flex-1 overflow-y-auto max-h-[420px] divide-y divide-slate-800/40 p-2 space-y-2">
          <div v-if="holdingList.length === 0" class="text-center text-slate-500 text-xs py-12 italic">{{ $t('mc.empty_holding', 'Holding room is empty') }}</div>
          <draggable 
            v-else
            v-model="holdingList" 
            group="holdingQueue" 
            item-key="id" 
            @end="onQueueReorder"
            ghost-class="opacity-40"
          >
            <template #item="{ element: item }">
              <div class="p-3 bg-slate-950/60 border border-slate-800/80 rounded-xl cursor-grab active:cursor-grabbing hover:border-purple-500/30 transition-all hover:bg-slate-900/40">
                <div class="flex items-center gap-2 mb-1.5">
                  <span class="material-symbols-outlined text-slate-600 text-sm">drag_indicator</span>
                  <span class="text-purple-400 font-mono text-xs font-black">#{{ item.queueNumber }}</span>
                  <span class="text-slate-200 text-sm font-bold flex-1 truncate">{{ item.user?.fullName }}</span>
                </div>
                <p class="text-slate-500 text-xs mb-3 truncate ml-6">{{ item.major }} · {{ $t('mc.seat', 'Seat') }} {{ item.user?.seatBookings?.[0]?.seatNumber || 'N/A' }}</p>
                <button @click="updateStatus(item, 'waiting')"
                  class="w-full py-2 bg-gradient-to-r from-purple-500 to-purple-650 hover:from-purple-400 hover:to-purple-500 text-slate-950 text-xs font-black rounded-lg transition-colors flex items-center justify-center gap-1 btn-ripple">
                  <span class="material-symbols-outlined text-xs font-bold">play_arrow</span> {{ $t('mc.return_queue', 'Return to Queue') }}
                </button>
              </div>
            </template>
          </draggable>
        </div>
      </div>

      <!-- Completed Column -->
      <div class="bg-slate-900/50 border border-emerald-500/20 rounded-2xl flex flex-col shadow-xl backdrop-blur-md">
        <div class="flex items-center justify-between px-4 py-3.5 border-b border-emerald-500/10 bg-gradient-to-r from-emerald-500/5 to-transparent">
          <div class="flex items-center gap-2">
            <span class="w-2.5 h-2.5 bg-emerald-400 rounded-full shadow-[0_0_8px_#10b981]"></span>
            <span class="text-slate-100 text-sm font-black uppercase tracking-wider">{{ $t('mc.completed', 'Completed') }}</span>
          </div>
          <span class="bg-emerald-500/20 text-emerald-400 text-xs px-2.5 py-0.5 rounded-full font-mono">{{ completedList.length }}</span>
        </div>
        <div class="flex-1 overflow-y-auto max-h-[420px] p-2 space-y-2">
          <div v-if="completedList.length === 0" class="text-center text-slate-500 text-xs py-12 italic">{{ $t('mc.none_completed', 'None completed yet') }}</div>
          <div v-for="item in completedList" :key="item.id" 
            class="flex items-center gap-3 p-3 bg-slate-950/30 border border-slate-900 rounded-xl hover:border-emerald-500/20 transition-all">
            <span class="material-symbols-outlined text-emerald-400 text-lg">check_circle</span>
            <div class="flex-1 min-w-0">
              <p class="text-slate-200 text-xs font-bold truncate">{{ item.user?.fullName }}</p>
              <p class="text-slate-500 text-[10px] font-mono mt-0.5">{{ formatTime(item.completedTime) }}</p>
            </div>
            <span class="text-slate-400 font-mono text-xs">#{{ item.queueNumber }}</span>
          </div>
        </div>
      </div>
    </div>

    <!-- Toast Notification -->
    <Transition name="toast">
      <div v-if="toast" class="fixed bottom-6 right-6 z-50 bg-slate-900 border border-amber-500/30 rounded-2xl px-5 py-3.5 flex items-center gap-3 shadow-[0_10px_30px_rgba(0,0,0,0.8)]">
        <span class="w-2.5 h-2.5 bg-amber-400 rounded-full animate-ping"></span>
        <span class="text-slate-100 text-sm font-bold">{{ toast }}</span>
      </div>
    </Transition>
  </div>
</template>

<script setup>
import { onMounted, onUnmounted } from 'vue';
import draggable from 'vuedraggable';
import { useCeremonyControl } from '@/composables/mc/useCeremonyControl';

const {
  queue, filterMajor, toastMsg: toast,
  waitingList, readyList, holdingList,
  onStageStudent, completedList, majors,
  fetchQueue, updateStatus, onQueueReorder, sortQueueBySeat,
  statusLabel, formatTime,
  initSocket, cleanupSocket
} = useCeremonyControl();

onMounted(async () => {
  await fetchQueue();
  initSocket();
});

onUnmounted(() => {
  cleanupSocket();
});
</script>

<style scoped>
/* Sweep spotlight animations */
@keyframes sweep {
  0% { transform: translateX(-100%); }
  50%, 100% { transform: translateX(100%); }
}
.animate-sweep {
  animation: sweep 8s ease-in-out infinite;
}

.animate-pulse-slow {
  animation: pulse 4s cubic-bezier(0.4, 0, 0.6, 1) infinite;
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
  width: 350px;
  height: 350px;
}

/* Toast Transition */
.toast-enter-active, .toast-leave-active { transition: all 0.3s cubic-bezier(0.25, 1, 0.5, 1); }
.toast-enter-from { opacity: 0; transform: translateY(20px) scale(0.9); }
.toast-leave-to { opacity: 0; transform: translateX(20px); }
</style>
