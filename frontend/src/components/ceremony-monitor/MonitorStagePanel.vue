<template>
  <div class="relative overflow-hidden glass-card mesh-gradient animate-mesh border-none p-6 md:p-8 shadow-2xl min-h-[250px] md:min-h-[300px] flex flex-col group hover-lift transition-all duration-700"
       :class="isFocusMode ? 'lg:col-span-1' : ''">
    <div class="absolute inset-0 opacity-20 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')]"></div>

    <h3 class="text-white/60 text-[10px] font-black tracking-[0.2em] uppercase mb-6 flex items-center gap-2 relative z-10">
      <span class="material-symbols-outlined text-white/80 text-sm">theater_comedy</span>
      {{ $t('staff.currently_on_stage', 'Currently On Stage') }}
    </h3>

    <div v-if="onStageInfo" class="flex-1 flex flex-col justify-center items-center text-center gap-4 relative z-10">
      <div class="w-20 h-20 bg-white/20 backdrop-blur-xl rounded-2xl flex items-center justify-center shadow-2xl border-2 border-white/30 neon-glow-info">
        <span class="text-4xl text-white font-black drop-shadow-lg">{{ onStageInfo.studentName?.[0] || '?' }}</span>
      </div>
      <div>
        <h2 class="text-2xl md:text-3xl font-black text-white leading-tight drop-shadow-xl">{{ onStageInfo.studentName }}</h2>
        <p class="text-white/70 text-sm mt-1 md:text-base font-medium italic">{{ onStageInfo.major }} · {{ $t('staff.queue_number', 'Queue #') }}{{ onStageInfo.queueNumber }}</p>
        <span class="inline-flex items-center gap-1.5 mt-4 px-4 py-2 bg-white/10 backdrop-blur-md text-white rounded-full text-[10px] font-black tracking-widest border border-white/20 neon-glow-success animate-pulse">
          <span class="material-symbols-outlined text-xs">mic</span>
          {{ $t('staff.on_stage_now', 'ON STAGE NOW') }}
        </span>
      </div>
    </div>

    <div v-else class="flex-1 flex flex-col justify-center items-center text-center relative z-10">
      <div class="w-16 h-16 rounded-full bg-white/5 border border-white/10 flex items-center justify-center mb-4">
         <span class="material-symbols-outlined text-4xl text-white/20">hourglass_empty</span>
      </div>
      <p class="text-white/40 text-xs font-bold uppercase tracking-widest">{{ $t('staff.waiting_next_student', 'Waiting for next student...') }}</p>
    </div>
  </div>
</template>

<script setup>
defineProps({
  onStageInfo: {
    type: Object,
    default: null
  },
  isFocusMode: {
    type: Boolean,
    required: true
  }
});
</script>
