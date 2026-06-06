<template>
  <div class="p-6 sm:p-8 rounded-[2.5rem] border border-gray-200/60 dark:border-white/10 bg-white/60 dark:bg-white/[0.03] backdrop-blur-3xl shadow-[0_8px_30px_rgb(0,0,0,0.04)] dark:shadow-[0_20px_50px_rgba(0,0,0,0.3)] relative overflow-hidden group transition-all duration-500">
    <div class="mb-4 sm:mb-8">
      <h2 class="text-lg sm:text-2xl font-black text-black dark:text-white flex items-center gap-3">
        <span class="material-symbols-outlined text-indigo-500">auto_awesome_motion</span>
        {{ $t('student.timeline_title') }}
      </h2>
      <p class="text-[10px] text-gray-400 font-bold uppercase tracking-widest pl-9">{{ $t('student.timeline_subtitle') }}</p>
    </div>

    <div class="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
      <div
        v-for="event in timeline"
        :key="event.title"
        class="relative p-4 sm:p-6 rounded-3xl border-2 transition-all duration-300 hover:shadow-premium group/event"
        :class="[
          event.status === 'completed' ? 'bg-gray-50/50 dark:bg-white/5 border-gray-100 dark:border-white/5 opacity-80' : 
          event.status === 'active' ? 'bg-white dark:bg-black border-indigo-500 shadow-glow ring-4 ring-indigo-500/10' :
          'bg-white dark:bg-black border-gray-100 dark:border-white/10'
        ]"
      >
        <!-- Status Badge -->
        <div class="flex justify-between items-start mb-4 sm:mb-6">
          <div class="w-10 h-10 rounded-2xl flex items-center justify-center text-white shadow-lg" 
            :class="[
              event.status === 'completed' ? 'bg-emerald-500 shadow-emerald-500/20' : 
              event.status === 'active' ? 'bg-amber-500 shadow-amber-500/20' : 
              'bg-indigo-600 shadow-indigo-500/20'
            ]">
            <span class="material-symbols-outlined text-xl">{{ event.icon }}</span>
          </div>
          <span class="px-3 py-1 rounded-full text-[8px] font-black uppercase tracking-widest" :class="event.badgeClass">
            {{ event.badge }}
          </span>
        </div>
        
        <h3 class="font-black text-base sm:text-lg text-black dark:text-white mb-1 sm:mb-2 tracking-tight line-clamp-1 group-hover/event:text-indigo-600 transition-colors">{{ event.title }}</h3>
        <p class="text-[10px] text-gray-500 dark:text-gray-400 mb-6 font-medium leading-relaxed line-clamp-2">{{ event.description }}</p>
        
        <div class="space-y-3 pt-4 border-t border-gray-50 dark:border-gray-800/50">
          <div class="flex items-center gap-3">
            <div class="w-6 h-6 rounded-lg bg-gray-50 dark:bg-gray-900 flex items-center justify-center text-gray-400">
              <span class="material-symbols-outlined text-sm">calendar_month</span>
            </div>
            <span class="text-[11px] font-black tracking-tight text-gray-700 dark:text-gray-300">{{ event.date }}</span>
          </div>
          <div class="flex items-center gap-3">
            <div class="w-6 h-6 rounded-lg bg-gray-50 dark:bg-gray-900 flex items-center justify-center text-gray-400">
              <span class="material-symbols-outlined text-sm">schedule</span>
            </div>
            <span class="text-[11px] font-black tracking-tight text-gray-700 dark:text-gray-300">{{ event.time }}</span>
          </div>
          <div class="flex items-center gap-3">
            <div class="w-6 h-6 rounded-lg bg-gray-50 dark:bg-gray-900 flex items-center justify-center text-gray-400">
              <span class="material-symbols-outlined text-sm">location_on</span>
            </div>
            <span class="text-[11px] font-black tracking-tight text-gray-700 dark:text-gray-300 line-clamp-1">{{ event.location }}</span>
          </div>
        </div>
        
        <a 
          v-if="getMapUrl(event)" 
          :href="getMapUrl(event)" 
          target="_blank" 
          class="mt-6 w-full flex items-center justify-center gap-2 py-2 px-4 rounded-xl bg-gray-50 hover:bg-indigo-50 dark:bg-gray-900 dark:hover:bg-indigo-900/20 text-gray-400 hover:text-indigo-600 dark:hover:text-indigo-400 text-[10px] font-black uppercase tracking-widest transition-all border border-transparent hover:border-indigo-200 dark:hover:border-indigo-800"
        >
          <span class="material-symbols-outlined text-sm">map</span>
          {{ $t('student.navigate') }}
        </a>
      </div>
    </div>
  </div>
</template>

<script setup>
defineProps({
  timeline: {
    type: Array,
    required: true
  }
});

const getMapUrl = (event) => {
  if (event.mapLink) {
    if (event.mapLink.includes('google.com/search')) {
      try {
        const url = new URL(event.mapLink);
        const q = url.searchParams.get('q');
        if (q) {
          return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(q)}`;
        }
      } catch (e) {
        // Silently fail and fallback
      }
    }
    return event.mapLink;
  }
  
  if (event.location && event.location !== 'Online' && event.location !== 'TBA') {
    return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(event.location)}`;
  }
  
  return null;
};
</script>
