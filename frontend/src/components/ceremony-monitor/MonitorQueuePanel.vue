<template>
  <div class="glass-card p-6 border-transparent flex flex-col min-h-[350px] md:min-h-[450px] bg-white dark:bg-gray-800 shadow-sm transition-all duration-700" 
       :class="isFocusMode ? 'lg:col-span-1 border-primary/20 neon-glow-info' : ''">
    
    <!-- Header controls -->
    <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
      <h3 class="text-gray-500 dark:text-gray-400 text-[10px] font-black tracking-[0.2em] uppercase flex items-center gap-2">
        <span class="material-symbols-outlined text-yellow-500 text-sm">groups</span>
        Ceremony Queue
      </h3>
      <div class="flex items-center gap-2">
        <select 
          :value="filterMajor"
          @change="$emit('update:filterMajor', $event.target.value)"
          class="text-[10px] font-black uppercase tracking-widest bg-gray-50/50 dark:bg-gray-700/50 border-none rounded-full px-4 py-2 focus:ring-1 focus:ring-primary text-gray-600 dark:text-gray-300 cursor-pointer"
        >
          <option value="">All Majors</option>
          <option v-for="m in uniqueMajors" :key="m" :value="m">{{ m }}</option>
        </select>
        <button @click="$emit('sync')" :disabled="loadingQueue" class="text-primary hover:text-white hover:bg-primary transition-all p-2 rounded-full glass-card border-none disabled:opacity-50 press-feedback shadow-lg">
          <span class="material-symbols-outlined text-sm font-bold block" :class="{'animate-spin': loadingQueue}">sync</span>
        </button>
      </div>
    </div>

    <!-- Elegant English Tab bar -->
    <div class="flex border-b border-gray-100 dark:border-gray-700/50 mb-4 shrink-0">
      <button 
        @click="activeTab = 'active'"
        class="flex-1 pb-3 text-[10px] font-black uppercase tracking-widest transition-colors border-b-2 text-center"
        :class="activeTab === 'active' ? 'border-primary text-primary font-black' : 'border-transparent text-gray-400 hover:text-gray-600 dark:hover:text-gray-300'"
      >
        Active Queue ({{ activeList.length }})
      </button>
      <button 
        @click="activeTab = 'holding'"
        class="flex-1 pb-3 text-[10px] font-black uppercase tracking-widest transition-colors border-b-2 text-center flex items-center justify-center gap-1.5"
        :class="activeTab === 'holding' ? 'border-purple-500 text-purple-500 font-black' : 'border-transparent text-gray-400 hover:text-gray-600 dark:hover:text-gray-300'"
      >
        <span class="material-symbols-outlined text-sm">pause_circle</span>
        Holding Room ({{ holdingList.length }})
      </button>
    </div>

    <div v-if="loadingQueue && waitingList.length === 0" class="flex-1 space-y-3">
       <div v-for="i in 5" :key="i" class="h-16 glass-card border-none bg-white/5 animate-shimmer"></div>
    </div>
    
    <!-- Tab 1: Active Queue (Draggable) -->
    <template v-else-if="activeTab === 'active'">
      <draggable 
        v-if="activeList.length > 0" 
        v-model="activeList"
        group="active-staff-queue"
        item-key="id"
        @end="$emit('reorder')"
        ghost-class="opacity-50"
        class="flex-1 overflow-y-auto space-y-2 pr-2 custom-scrollbar"
      >
        <template #item="{ element: student }">
          <div 
            class="flex items-center gap-3 p-3 rounded-2xl glass-card border-none transition-all duration-300 hover:scale-[1.01] hover:bg-gray-50 dark:hover:bg-gray-700/50 group"
            :class="student.status === 'ready' ? 'neon-glow-warning bg-yellow-500/5' : 'bg-gray-50 dark:bg-gray-700/30'">
            
            <span class="material-symbols-outlined text-gray-400 cursor-grab active:cursor-grabbing text-sm shrink-0 group-hover:text-primary transition-colors">drag_indicator</span>
            
            <div class="w-12 h-12 rounded-xl flex items-center justify-center text-white font-black shrink-0 shadow-lg transform group-hover:rotate-3 transition-transform"
                 :class="student.status === 'ready' ? 'bg-gradient-to-br from-yellow-400 to-orange-500' : 'bg-gradient-to-br from-gray-400 to-gray-500'">
              #{{ student.queueNumber }}
            </div>
            
            <div class="flex-1 min-w-0 flex items-center justify-between gap-2">
              <div class="min-w-0 flex-1">
                <p class="text-gray-900 dark:text-white text-sm font-black truncate">{{ student.studentName }}</p>
                <p class="text-gray-500 text-[10px] font-bold uppercase tracking-tighter truncate mt-0.5">{{ student.major }}</p>
              </div>
              <div class="flex items-center gap-2 shrink-0">
                <span class="px-2 py-1 rounded-md text-[10px] font-black tracking-widest uppercase"
                      :class="student.status === 'ready' ? 'bg-yellow-500/20 text-yellow-600 dark:text-yellow-400' : 'bg-gray-100 dark:bg-gray-700 text-gray-500'">
                  {{ student.status }}
                </span>
                <!-- Pause / Hold student action -->
                <button 
                  @click.stop="putOnHold(student)"
                  class="p-1.5 text-purple-500 hover:bg-purple-100 dark:hover:bg-purple-950/40 rounded-full transition-colors flex items-center justify-center press-feedback"
                  title="Move to Holding Room"
                >
                  <span class="material-symbols-outlined text-sm font-bold">pause_circle</span>
                </button>
              </div>
            </div>
          </div>
        </template>
      </draggable>
      <div v-else class="flex-1 flex flex-col items-center justify-center text-center px-4 opacity-40">
         <span class="material-symbols-outlined text-5xl text-gray-400 block mb-3">event_seat</span>
         <p class="text-gray-400 text-xs font-bold uppercase tracking-widest">Active queue is empty.</p>
      </div>
    </template>

    <!-- Tab 2: Holding Room (Draggable list) -->
    <template v-else-if="activeTab === 'holding'">
      <draggable 
        v-if="holdingList.length > 0" 
        v-model="holdingList"
        group="active-staff-queue"
        item-key="id"
        @end="$emit('reorder')"
        ghost-class="opacity-50"
        class="flex-1 overflow-y-auto space-y-2 pr-2 custom-scrollbar"
      >
        <template #item="{ element: student }">
          <div 
            class="flex items-center gap-3 p-3 rounded-2xl glass-card border-none bg-purple-500/5 hover:bg-purple-500/10 transition-all duration-300 group cursor-move"
          >
            <span class="material-symbols-outlined text-gray-400 cursor-grab active:cursor-grabbing text-sm shrink-0 group-hover:text-purple-500 transition-colors">drag_indicator</span>
            
            <div class="w-12 h-12 rounded-xl flex items-center justify-center text-white font-black shrink-0 shadow-lg bg-gradient-to-br from-purple-500 to-indigo-600">
              #{{ student.queueNumber }}
            </div>
            
            <div class="flex-1 min-w-0 flex items-center justify-between gap-2">
              <div class="min-w-0 flex-1">
                <p class="text-gray-900 dark:text-white text-sm font-black truncate">{{ student.studentName }}</p>
                <div class="flex items-center gap-1.5 mt-0.5">
                  <p class="text-gray-500 text-[10px] font-bold uppercase tracking-tighter truncate">{{ student.major }}</p>
                  <span class="text-gray-300 dark:text-gray-600 text-xs">•</span>
                  <span class="text-purple-600 dark:text-purple-400 text-[9px] font-black uppercase tracking-widest">Late / Restroom</span>
                </div>
              </div>
              <!-- Release student back to waiting list -->
              <button 
                @click.stop="releaseFromHold(student)"
                class="px-3 py-1.5 bg-gradient-to-r from-purple-500 to-indigo-600 hover:from-purple-400 hover:to-indigo-500 text-white text-[10px] font-black uppercase tracking-widest rounded-full transition-all flex items-center gap-1 shadow-[0_0_10px_rgba(168,85,247,0.3)] press-feedback shrink-0"
              >
                <span class="material-symbols-outlined text-xs">play_arrow</span>
                Release
              </button>
            </div>
          </div>
        </template>
      </draggable>
      <div v-else class="flex-1 flex flex-col items-center justify-center text-center px-4 opacity-40">
         <span class="material-symbols-outlined text-5xl text-purple-400 block mb-3">hourglass_empty</span>
         <p class="text-gray-400 text-xs font-bold uppercase tracking-widest">Holding room is empty.</p>
      </div>
    </template>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue';
import draggable from 'vuedraggable';
import api from '@/services/api';

const props = defineProps({
  waitingList: {
    type: Array,
    required: true
  },
  filterMajor: {
    type: String,
    required: true
  },
  uniqueMajors: {
    type: Array,
    required: true
  },
  loadingQueue: {
    type: Boolean,
    required: true
  },
  isFocusMode: {
    type: Boolean,
    required: true
  }
});

const emit = defineEmits(['update:waitingList', 'update:filterMajor', 'sync', 'reorder']);

const activeTab = ref('active');

const activeList = computed({
  get: () => props.waitingList.filter(s => s.status === 'waiting' || s.status === 'ready'),
  set: (newVal) => {
    const otherList = props.waitingList.filter(s => s.status === 'holding');
    emit('update:waitingList', [...newVal, ...otherList]);
  }
});

const holdingList = computed({
  get: () => props.waitingList.filter(s => s.status === 'holding'),
  set: (newVal) => {
    const otherList = props.waitingList.filter(s => s.status !== 'holding');
    emit('update:waitingList', [...otherList, ...newVal]);
  }
});

const putOnHold = async (student) => {
  try {
    await api.patch(`/mc/queue/${student.id}/status`, { status: 'holding' });
    emit('sync');
  } catch (e) {
    console.error('Error putting student on hold:', e);
  }
};

const releaseFromHold = async (student) => {
  try {
    await api.patch(`/mc/queue/${student.id}/status`, { status: 'waiting' });
    emit('sync');
  } catch (e) {
    console.error('Error releasing student from hold:', e);
  }
};
</script>

