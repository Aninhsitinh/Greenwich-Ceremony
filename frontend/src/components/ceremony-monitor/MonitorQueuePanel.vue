<template>
  <div class="bg-white/60 dark:bg-white/[0.03] backdrop-blur-2xl rounded-[2rem] p-6 border border-gray-200/50 dark:border-white/5 flex flex-col min-h-[400px] md:min-h-[500px] shadow-sm transition-all duration-700" 
       :class="isFocusMode ? 'lg:col-span-1 border-[#003087]/20 shadow-[0_0_15px_rgba(0,48,135,0.3)]' : ''">
    
    <!-- Header controls -->
    <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6 shrink-0">
      <h3 class="text-gray-500 dark:text-gray-400 text-[10px] font-black tracking-[0.2em] uppercase flex items-center gap-2">
        <span class="material-symbols-outlined text-[#003087] dark:text-blue-400 text-sm">groups</span>
        {{ $t('staff.ceremony_queue_manager', 'Ceremony Queue Manager') }}
      </h3>
      <div class="flex items-center gap-2">
        <select 
          :value="filterMajor"
          @change="$emit('update:filterMajor', $event.target.value)"
          class="text-[10px] font-black uppercase tracking-widest bg-white/50 dark:bg-black/20 border-none rounded-full px-4 py-2 focus:ring-1 focus:ring-[#003087] text-gray-600 dark:text-gray-300 cursor-pointer backdrop-blur-sm"
        >
          <option value="">{{ $t('staff.all_majors', 'All Majors') }}</option>
          <option v-for="m in uniqueMajors" :key="m" :value="m">{{ m }}</option>
        </select>
        <button @click="$emit('sync')" :disabled="loadingQueue" class="text-[#003087] dark:text-blue-400 hover:text-white hover:bg-[#003087] dark:hover:bg-blue-600 transition-all p-2 rounded-full bg-white/50 dark:bg-white/5 backdrop-blur-sm disabled:opacity-50 press-feedback shadow-sm">
          <span class="material-symbols-outlined text-sm font-bold block" :class="{'animate-spin': loadingQueue}">sync</span>
        </button>
      </div>
    </div>

    <div v-if="loadingQueue && waitingList.length === 0" class="flex-1 space-y-3">
       <div v-for="i in 5" :key="i" class="h-16 glass-card border-none bg-white/5 animate-shimmer"></div>
    </div>
    
    <!-- 2-Column Side-by-Side Draggable Boards -->
    <div v-else class="grid grid-cols-1 md:grid-cols-2 gap-6 flex-1 min-h-[300px]">
      
      <!-- Column 1: Active Queue -->
      <div class="flex flex-col bg-gray-50/30 dark:bg-gray-800/30 rounded-2xl p-4 border border-gray-100 dark:border-gray-700/50">
        <div class="flex flex-col mb-3 shrink-0">
          <h4 class="text-xs font-black uppercase tracking-widest text-gray-500 dark:text-gray-400 flex items-center gap-1.5 mb-2">
            <span class="w-2 h-2 rounded-full bg-[#003087] dark:bg-blue-500 animate-pulse"></span>
            {{ $t('staff.active_queue', 'Active Queue') }} ({{ activeList.length }})
          </h4>
          
          <!-- Bulk Row Ready Buttons -->
          <div v-if="activeRowsWaiting.length > 0" class="flex flex-wrap gap-2 items-center bg-yellow-500/5 p-2 rounded-xl border border-yellow-500/20">
            <span class="text-xs font-black text-yellow-600 dark:text-yellow-500 flex items-center gap-1">
              <span class="material-symbols-outlined text-[16px]">done_all</span>
              MARK ROW READY:
            </span>
            <button 
              v-for="row in activeRowsWaiting" 
              :key="row.name"
              @click="markRowReady(row.name)"
              class="px-2.5 py-1 bg-yellow-600/20 hover:bg-yellow-500 hover:text-white dark:bg-yellow-900/40 dark:hover:bg-yellow-600 text-yellow-700 dark:text-yellow-400 text-xs font-black rounded-lg transition-all border border-yellow-500/30 flex items-center gap-1.5"
              :title="`${row.count} students waiting in this row`"
            >
              <span>{{ row.name }}</span>
              <span class="bg-yellow-500/20 dark:bg-black/20 px-1.5 py-0.5 rounded-md text-[9px] font-mono border border-yellow-500/20">{{ row.count }}</span>
            </button>
          </div>
        </div>
        
        <draggable 
          v-model="activeList"
          group="staff-queue-group"
          item-key="id"
          @change="onActiveListChange"
          ghost-class="opacity-50"
          class="flex-1 overflow-y-auto space-y-2 pr-1 custom-scrollbar min-h-[200px]"
        >
          <template #item="{ element: student }">
            <div 
              class="flex items-center gap-2 xl:gap-3 p-2 xl:p-3 rounded-2xl bg-white/50 dark:bg-white/5 border border-gray-200/50 dark:border-white/5 backdrop-blur-sm transition-all duration-300 hover:scale-[1.01] hover:shadow-sm group cursor-move hover:bg-white/80 dark:hover:bg-white/10"
              :class="student.status === 'ready' ? 'neon-glow-warning bg-yellow-500/5' : ''">
              
              <span class="material-symbols-outlined text-gray-400 cursor-grab active:cursor-grabbing text-sm shrink-0 group-hover:text-[#003087] dark:group-hover:text-blue-400 transition-colors hidden xl:block">drag_indicator</span>
              
              <div class="w-8 h-8 xl:w-10 xl:h-10 rounded-xl flex items-center justify-center text-white text-[10px] xl:text-xs font-black shrink-0 shadow-sm"
                   :class="student.status === 'ready' ? 'bg-gradient-to-br from-yellow-400 to-orange-500' : 'bg-gradient-to-br from-gray-400 to-gray-500'">
                #{{ student.queueNumber }}
              </div>
              
              <div class="flex-1 min-w-0">
                <p class="text-gray-900 dark:text-white text-[11px] xl:text-xs font-black truncate">{{ student.studentName }}</p>
                <div class="flex flex-wrap items-center gap-1 mt-0.5">
                  <p class="text-gray-500 text-[8px] font-bold uppercase tracking-tighter truncate">{{ student.major }}</p>
                  <span v-if="student.seatNumber" class="text-gray-400 text-[8px] font-mono border border-gray-200 dark:border-gray-700 rounded px-0.5 xl:px-1">{{ student.seatNumber }}</span>
                  <span class="px-1 py-0.5 rounded text-[7px] xl:text-[8px] font-black uppercase tracking-widest shrink-0"
                        :class="student.status === 'ready' ? 'bg-yellow-500/20 text-yellow-600 dark:text-yellow-400' : 'bg-gray-100 dark:bg-gray-700 text-gray-500'">
                    {{ student.status }}
                  </span>
                </div>
              </div>

              <!-- Action Buttons -->
              <div class="flex gap-1 xl:gap-2 shrink-0 opacity-100 xl:opacity-0 xl:group-hover:opacity-100 transition-opacity">
                <button v-if="student.status !== 'ready'" @click.stop="updateStudentStatus(student, 'ready')" 
                        class="p-1.5 xl:p-2.5 bg-yellow-100 dark:bg-yellow-900/40 text-yellow-600 dark:text-yellow-400 rounded-lg xl:rounded-xl hover:bg-yellow-200 dark:hover:bg-yellow-800/60 transition-colors shadow-sm"
                        title="Mark as Ready">
                  <span class="material-symbols-outlined text-base xl:text-lg block">notifications_active</span>
                </button>
                <button v-if="student.status === 'ready'" @click.stop="updateStudentStatus(student, 'waiting')" 
                        class="p-1.5 xl:p-2.5 bg-gray-100 dark:bg-gray-800/80 text-gray-500 dark:bg-gray-700 text-gray-500 rounded-lg xl:rounded-xl hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors shadow-sm"
                        title="Revert to Waiting">
                  <span class="material-symbols-outlined text-base xl:text-lg block">undo</span>
                </button>
                <button @click.stop="updateStudentStatus(student, 'holding')" 
                        class="p-1.5 xl:p-2.5 bg-purple-100 dark:bg-purple-900/40 text-purple-600 dark:text-purple-400 rounded-lg xl:rounded-xl hover:bg-purple-200 dark:hover:bg-purple-800/60 transition-colors shadow-sm"
                        title="Move to Holding Room">
                  <span class="material-symbols-outlined text-base xl:text-lg block">pause_circle</span>
                </button>
              </div>
            </div>
          </template>
        </draggable>
      </div>

      <!-- Column 2: Holding Room -->
      <div class="flex flex-col bg-purple-500/5 dark:bg-purple-950/10 rounded-2xl p-4 border border-purple-100/50 dark:border-purple-500/10">
        <h4 class="text-xs font-black uppercase tracking-widest text-purple-600 dark:text-purple-400 mb-3 flex items-center gap-1.5 shrink-0">
          <span class="w-2 h-2 rounded-full bg-purple-500 shadow-[0_0_6px_rgba(168,85,247,0.6)]"></span>
          {{ $t('staff.holding_room', 'Holding Room') }} ({{ holdingList.length }})
        </h4>

        <draggable 
          v-model="holdingList"
          group="staff-queue-group"
          item-key="id"
          @change="onHoldingListChange"
          ghost-class="opacity-50"
          class="flex-1 overflow-y-auto space-y-2 pr-1 custom-scrollbar min-h-[200px]"
        >
          <template #item="{ element: student }">
            <div 
              class="flex items-center gap-2 xl:gap-3 p-2 xl:p-3 rounded-2xl bg-white/50 dark:bg-white/5 border border-purple-100/20 dark:border-purple-500/10 backdrop-blur-sm transition-all duration-300 hover:scale-[1.01] hover:shadow-sm group cursor-move hover:bg-white/80 dark:hover:bg-white/10"
            >
              <span class="material-symbols-outlined text-gray-400 cursor-grab active:cursor-grabbing text-sm shrink-0 group-hover:text-purple-500 transition-colors hidden xl:block">drag_indicator</span>
              
              <div class="w-8 h-8 xl:w-10 xl:h-10 rounded-xl flex items-center justify-center text-white text-[10px] xl:text-xs font-black shrink-0 shadow-sm bg-gradient-to-br from-purple-500 to-indigo-600">
                #{{ student.queueNumber }}
              </div>
              
              <div class="flex-1 min-w-0">
                <p class="text-gray-900 dark:text-white text-[11px] xl:text-xs font-black truncate">{{ student.studentName }}</p>
                <div class="flex flex-wrap items-center gap-1 mt-0.5">
                  <p class="text-gray-500 text-[8px] font-bold uppercase tracking-tighter truncate">{{ student.major }}</p>
                  <span class="text-purple-600 dark:text-purple-400 text-[7px] xl:text-[8px] font-black uppercase tracking-widest shrink-0">{{ $t('staff.late_restroom', 'Late/Restroom') }}</span>
                </div>
              </div>

              <!-- Action Buttons -->
              <div class="flex gap-1 xl:gap-2 shrink-0 opacity-100 xl:opacity-0 xl:group-hover:opacity-100 transition-opacity">
                <button @click.stop="updateStudentStatus(student, 'waiting')" 
                        class="p-1.5 xl:p-2.5 bg-blue-100 dark:bg-blue-900/40 text-blue-600 dark:text-blue-400 rounded-lg xl:rounded-xl hover:bg-blue-200 dark:hover:bg-blue-800/60 transition-colors shadow-sm"
                        title="Return to Active Queue">
                  <span class="material-symbols-outlined text-base xl:text-lg block">play_arrow</span>
                </button>
              </div>
            </div>
          </template>
        </draggable>
      </div>

    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue';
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

const activeList = computed({
  get: () => props.waitingList.filter(s => s.status === 'waiting' || s.status === 'ready'),
  set: (newVal) => {
    const updatedVal = newVal.map(s => {
      if (s.status === 'holding') {
        return { ...s, status: 'ready' };
      }
      return s;
    });

    updatedVal.forEach((item, index) => {
      item.queueNumber = index + 1;
    });

    const otherList = props.waitingList.filter(s => s.status === 'holding');
    emit('update:waitingList', [...updatedVal, ...otherList]);
  }
});

const holdingList = computed({
  get: () => props.waitingList.filter(s => s.status === 'holding'),
  set: (newVal) => {
    const updatedVal = newVal.map(s => {
      if (s.status === 'waiting' || s.status === 'ready') {
        return { ...s, status: 'holding' };
      }
      return s;
    });

    updatedVal.forEach((item, index) => {
      item.queueNumber = index + 1000;
    });

    const otherList = props.waitingList.filter(s => s.status !== 'holding');
    emit('update:waitingList', [...otherList, ...updatedVal]);
  }
});

const onActiveListChange = (evt) => {
  if (evt.added) {
    const student = evt.added.element;
    api.patch(`/mc/queue/${student.id}/status`, { status: 'ready' }).catch(console.error);
  }
  if (evt.added || evt.moved) {
    emit('reorder');
  }
};

const onHoldingListChange = (evt) => {
  if (evt.added) {
    const student = evt.added.element;
    api.patch(`/mc/queue/${student.id}/status`, { status: 'holding' }).catch(console.error);
  }
  if (evt.added || evt.moved) {
    emit('reorder');
  }
};

const updateStudentStatus = async (student, newStatus) => {
  try {
    // Optimistic update
    const index = props.waitingList.findIndex(s => s.id === student.id);
    if (index !== -1) {
      const updatedList = [...props.waitingList];
      updatedList[index] = { ...updatedList[index], status: newStatus };
      emit('update:waitingList', updatedList);
    }
    
    await api.patch(`/mc/queue/${student.id}/status`, { status: newStatus });
    // Emit sync to fetch real sequence numbering from backend
    emit('sync');
  } catch (err) {
    console.error('Failed to update status', err);
    emit('sync'); // Revert optimistic update on error
  }
};

const getRowFromSeat = (seatNumber) => {
  if (!seatNumber) return null;
  // Extract alphabetic characters or alphanumeric prefix before the final digits
  // e.g. "CL-A1" -> "CL-A", "B12" -> "B", "VIP-1" -> "VIP-"
  const match = seatNumber.match(/^([A-Za-z-]+)/);
  return match ? match[1] : null;
};

// Get unique rows from waiting list that have waiting students
const activeRowsWaiting = computed(() => {
  const rowCounts = {};
  props.waitingList.forEach(q => {
    if (q.status === 'waiting' && q.seatNumber) {
      const row = getRowFromSeat(q.seatNumber);
      if (row) {
        rowCounts[row] = (rowCounts[row] || 0) + 1;
      }
    }
  });
  return Object.keys(rowCounts).sort().map(row => ({
    name: row,
    count: rowCounts[row]
  }));
});

const markRowReady = async (rowName) => {
  const studentsInRow = activeList.value.filter(s => s.status === 'waiting' && getRowFromSeat(s.seatNumber) === rowName);
  if (studentsInRow.length === 0) return;

  // Optimistic UI
  const updatedList = [...props.waitingList];
  studentsInRow.forEach(student => {
    const index = updatedList.findIndex(s => s.id === student.id);
    if (index !== -1) {
      updatedList[index] = { ...updatedList[index], status: 'ready' };
    }
  });
  emit('update:waitingList', updatedList);

  // Send API requests concurrently
  try {
    await Promise.all(studentsInRow.map(student => 
      api.patch(`/mc/queue/${student.id}/status`, { status: 'ready' })
    ));
    emit('sync');
  } catch (error) {
    console.error(`Failed to update row ${rowName} status`, error);
    emit('sync'); // revert
  }
};
</script>

