<template>
  <div class="p-6 sm:p-8 rounded-[2.5rem] border border-gray-200/60 dark:border-white/10 bg-white/60 dark:bg-white/[0.03] backdrop-blur-3xl shadow-[0_8px_30px_rgb(0,0,0,0.04)] dark:shadow-[0_20px_50px_rgba(0,0,0,0.3)] relative overflow-hidden group transition-all duration-500">
    <!-- Top Header of Checklist -->
    <div class="flex items-center justify-between mb-4 sm:mb-8">
      <div class="space-y-1">
        <h2 class="text-lg sm:text-2xl font-black text-slate-800 dark:text-white flex items-center gap-3">
          {{ $t('journey.title') }}
        </h2>
        <p class="text-[10px] text-gray-400 font-bold uppercase tracking-widest pl-1">{{ $t('journey.subtitle') }}</p>
      </div>
      <div class="px-2.5 py-1 sm:px-4 sm:py-2 rounded-xl bg-indigo-500/10 dark:bg-indigo-500/20 border border-indigo-500/20 dark:border-indigo-500/30 shadow-sm">
        <span class="text-xs sm:text-sm font-black text-indigo-600 dark:text-indigo-400 font-mono">{{ completedTasks }} / {{ totalTasks }} Completed</span>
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
          class="group p-3 sm:p-5 rounded-3xl border-2 transition-all duration-300 relative overflow-hidden flex flex-col md:flex-row md:items-center justify-between gap-3 sm:gap-4 scroll-mt-20"
          :class="[
            item.locked 
              ? 'bg-gray-50/50 dark:bg-slate-900/20 border-gray-100 dark:border-white/5 opacity-50 cursor-not-allowed' 
              : item.completed
                ? 'bg-emerald-500/[0.03] dark:bg-emerald-500/[0.02] border-emerald-500/20 dark:border-emerald-500/10 hover:border-emerald-500/40 cursor-pointer shadow-sm hover:shadow-[0_0_15px_rgba(16,185,129,0.1)]'
                : 'bg-white dark:bg-slate-900/40 border-gray-200/60 dark:border-white/5 hover:border-indigo-500/50 hover:shadow-lg hover:-translate-y-0.5 cursor-pointer'
          ]"
        >
          <div class="flex items-center gap-3 sm:gap-5 relative z-10 flex-1 min-w-0">
            <!-- Step Number -->
            <div class="w-7 h-7 sm:w-10 sm:h-10 rounded-2xl flex items-center justify-center font-black text-xs font-mono shadow-inner shrink-0" 
              :class="item.completed ? 'bg-emerald-500/10 text-emerald-600 dark:bg-emerald-500/20 dark:text-emerald-400' : 'bg-gray-100 text-gray-400 dark:bg-slate-800 dark:text-slate-500'">
              {{ (index + 1).toString().padStart(2, '0') }}
            </div>
            
            <!-- Step Icon Box -->
            <div class="w-9 h-9 sm:w-12 sm:h-12 rounded-2xl flex items-center justify-center transition-all duration-500 group-hover:scale-110 shadow-md shrink-0" :class="{
              'bg-gradient-to-br from-indigo-500 to-purple-600 text-white shadow-[0_4px_12px_rgba(99,102,241,0.25)]': !item.locked && !item.completed,
              'bg-emerald-500 text-white shadow-[0_4px_12px_rgba(16,185,129,0.25)]': item.completed,
              'bg-gray-200 text-gray-400 dark:bg-slate-800 dark:text-slate-600': item.locked
            }">
              <span v-if="item.locked" class="material-symbols-outlined text-xl">lock</span>
              <span v-else-if="item.completed" class="material-symbols-outlined text-xl italic font-black">done_all</span>
              <span v-else class="material-symbols-outlined text-xl">{{ item.icon }}</span>
            </div>

            <!-- Text Content -->
            <div class="flex-1 min-w-0 py-1">
              <p class="font-black text-sm sm:text-lg tracking-tight mb-0.5" :class="{
                'text-slate-800 dark:text-white': !item.locked && !item.completed,
                'text-gray-400 dark:text-gray-600': item.locked,
                'text-emerald-600 dark:text-emerald-400': item.completed
              }">
                {{ item.label }}
              </p>
              <p class="text-xs text-gray-500 dark:text-slate-400 font-medium tracking-tight">{{ item.description }}</p>
              
              <!-- Help Info Box -->
              <div v-if="item.helpText" class="mt-2 text-[11px] sm:text-xs text-slate-500 dark:text-slate-400 bg-slate-50/80 dark:bg-slate-800/50 p-2.5 sm:p-3 rounded-xl border border-slate-100 dark:border-slate-700/50 leading-relaxed whitespace-normal relative transition-colors group-hover:border-indigo-100 dark:group-hover:border-indigo-900/30 group-hover:bg-indigo-50/30 dark:group-hover:bg-indigo-900/10">
                <span class="material-symbols-outlined text-[14px] float-left mr-1.5 text-indigo-400 dark:text-indigo-500 mt-0.5">info</span>
                {{ item.helpText }}
              </div>
            </div>
          </div>

          <!-- Action / Status Badge -->
          <div class="flex items-center justify-end shrink-0 relative z-10 pl-15 md:pl-0">
            <button
              v-if="!item.completed && !item.locked"
              class="px-3 py-1.5 sm:px-5 sm:py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 dark:bg-white dark:hover:bg-gray-100 text-white dark:text-slate-900 text-xs font-black transition-all shadow-md active:scale-95 btn-ripple"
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

<style scoped>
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
