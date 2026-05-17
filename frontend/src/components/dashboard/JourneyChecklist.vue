<template>
  <div class="glass-card p-8 border-none shadow-premium relative overflow-hidden group">
    <div class="flex items-center justify-between mb-8">
      <div class="space-y-1">
        <h2 class="text-2xl font-black text-black dark:text-white flex items-center gap-3">
          {{ $t('journey.title') }}
        </h2>
        <p class="text-[10px] text-gray-400 font-bold uppercase tracking-widest pl-9">{{ $t('journey.subtitle') }}</p>
      </div>
      <div class="px-4 py-2 rounded-xl bg-blue-50 dark:bg-blue-900/20 border border-blue-100 dark:border-blue-800 shadow-sm">
        <span class="text-sm font-black text-blue-600 dark:text-blue-400">{{ completedTasks }} / {{ totalTasks }}</span>
      </div>
    </div>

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
          @click="!item.locked && $router.push(item.path)"
          class="group p-5 rounded-3xl border-2 transition-all duration-300 relative overflow-hidden"
          :class="[
            item.locked 
              ? 'bg-white dark:bg-black border-gray-50 dark:border-white/5 opacity-60 cursor-not-allowed' 
              : item.completed
                ? 'bg-emerald-50/50 dark:bg-emerald-900/10 border-emerald-100/50 dark:border-emerald-800/20 hover:border-emerald-300 cursor-pointer shadow-sm hover:shadow-glow'
                : 'bg-white dark:bg-black border-gray-100 dark:border-white/10 hover:border-blue-500/50 hover:shadow-premium hover:-translate-y-1 cursor-pointer'
          ]"
        >
          <div class="flex items-center gap-5 relative z-10">
            <!-- Step Number -->
            <div class="w-10 h-10 rounded-2xl flex items-center justify-center font-black text-xs shadow-inner" 
              :class="item.completed ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-400' : 'bg-gray-100 text-gray-400 dark:bg-gray-700 dark:text-gray-500'">
              {{ (index + 1).toString().padStart(2, '0') }}
            </div>
            
            <div class="w-12 h-12 rounded-2xl flex items-center justify-center transition-all duration-500 group-hover:scale-110 shadow-lg" :class="{
              'bg-gradient-to-br from-blue-600 to-purple-600 text-white shadow-glow': !item.locked && !item.completed,
              'bg-emerald-500 text-white shadow-emerald-500/20': item.completed,
              'bg-gray-200 text-gray-400 dark:bg-gray-800': item.locked
            }">
              <span v-if="item.locked" class="material-symbols-outlined text-xl">lock</span>
              <span v-else-if="item.completed" class="material-symbols-outlined text-xl italic font-black">done_all</span>
              <span v-else class="material-symbols-outlined text-xl">{{ item.icon }}</span>
            </div>

            <div class="flex-1 min-w-0">
              <p class="font-black text-lg tracking-tight mb-0.5" :class="{
                'text-black dark:text-white': !item.locked,
                'text-gray-400 dark:text-gray-700': item.locked,
                'text-emerald-600 dark:text-emerald-400': item.completed
              }">
                {{ item.label }}
              </p>
              <p class="text-xs text-gray-500 dark:text-gray-500 font-medium tracking-tight">{{ item.description }}</p>
            </div>

            <!-- Action / Status Badge -->
            <button
              v-if="!item.completed && !item.locked"
              class="px-5 py-2.5 rounded-xl bg-black hover:bg-gray-900 dark:bg-white dark:hover:bg-gray-100 text-white dark:text-black text-xs font-black transition-all shadow-lg active:scale-95"
              @click.stop="$router.push(item.path)"
            >
              {{ item.action }}
            </button>
            <div v-else-if="item.completed" class="flex flex-col items-center">
              <div class="w-8 h-8 rounded-full bg-emerald-500/10 flex items-center justify-center text-emerald-500 mb-1">
                <span class="material-symbols-outlined text-sm">verified</span>
              </div>
              <span class="text-[8px] font-black uppercase text-emerald-500/80 tracking-widest">{{ $t('common.success_badge') }}</span>
            </div>
            <div v-else class="text-[10px] font-black text-gray-300 dark:text-gray-700 uppercase tracking-widest">{{ $t('common.locked') }}</div>
          </div>
        </div>
      </template>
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
</script>
