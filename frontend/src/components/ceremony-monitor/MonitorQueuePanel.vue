<template>
  <div class="glass-card p-6 border-transparent flex flex-col min-h-[350px] md:min-h-[450px] bg-white dark:bg-gray-800 shadow-sm transition-all duration-700" 
       :class="isFocusMode ? 'lg:col-span-1 border-primary/20 neon-glow-info' : ''">
    <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6">
      <h3 class="text-gray-500 dark:text-gray-400 text-[10px] font-black tracking-[0.2em] uppercase flex items-center gap-2">
        <span class="material-symbols-outlined text-yellow-500 text-sm">groups</span>
        Procession Queue ({{ waitingList.length }})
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

    <div v-if="loadingQueue && waitingList.length === 0" class="flex-1 space-y-3">
       <div v-for="i in 5" :key="i" class="h-16 glass-card border-none bg-white/5 animate-shimmer"></div>
    </div>
    
    <draggable 
      v-else-if="waitingList.length > 0" 
      :model-value="waitingList"
      @update:model-value="onDragUpdate"
      group="staff-queue"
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
          
          <div class="flex-1 min-w-0 flex items-center justify-between">
            <div>
              <p class="text-gray-900 dark:text-white text-sm font-black truncate">{{ student.studentName }}</p>
              <p class="text-gray-500 text-[10px] font-bold uppercase tracking-tighter truncate mt-0.5">{{ student.major }}</p>
            </div>
            <span class="px-2 py-1 rounded-md text-[10px] font-black tracking-widest shrink-0 uppercase"
                  :class="student.status === 'ready' ? 'bg-yellow-500/20 text-yellow-600 dark:text-yellow-400' : 'bg-gray-100 dark:bg-gray-700 text-gray-500'">
              {{ student.status }}
            </span>
          </div>
        </div>
      </template>
    </draggable>
    
    <div v-else class="flex-1 flex flex-col items-center justify-center text-center px-4 opacity-40">
       <span class="material-symbols-outlined text-5xl text-gray-400 block mb-3">event_seat</span>
       <p class="text-gray-400 text-xs font-bold uppercase tracking-widest">Queue is empty or filtered.</p>
    </div>
  </div>
</template>

<script setup>
import draggable from 'vuedraggable';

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

const onDragUpdate = (val) => {
  emit('update:waitingList', val);
};
</script>
