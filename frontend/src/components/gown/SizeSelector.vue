<template>
  <div class="glass-card p-8 border-transparent relative overflow-hidden bg-white dark:bg-black shadow-2xl">
    <div class="absolute inset-0 mesh-gradient opacity-5 dark:opacity-20 -z-10"></div>
    
    <div class="flex items-center gap-4 mb-8">
      <div class="w-12 h-12 rounded-xl bg-purple-500/10 flex items-center justify-center border border-purple-500/20">
        <span class="material-symbols-outlined text-purple-600 dark:text-purple-400">straighten</span>
      </div>
      <div>
        <h2 class="text-xl font-black text-black dark:text-white uppercase tracking-tighter">{{ $t('student.select_size') }}</h2>
        <p class="text-[10px] text-gray-500 dark:text-gray-400 font-bold uppercase tracking-widest">{{ $t('student.size_guide') }}</p>
      </div>
    </div>

    <div class="grid grid-cols-3 md:grid-cols-6 gap-3">
      <button
        v-for="size in gownSizes"
        :key="size.value"
        @click="$emit('select', size.value)"
        :disabled="isSubmitting || isSizeLocked"
        :class="[
          'p-4 rounded-2xl border-2 text-center transition-all relative overflow-hidden',
          selectedSize === size.value
            ? 'border-black bg-black text-white dark:border-white dark:bg-white dark:text-black shadow-lg'
            : 'border-gray-100 bg-white text-gray-400 hover:border-black dark:bg-black dark:border-white/10 dark:hover:border-white',
          isSizeLocked ? 'cursor-not-allowed opacity-50 grayscale' : ''
        ]"
      >
        <div v-if="isSubmitting && selectedSize === size.value" class="absolute inset-0 flex items-center justify-center bg-black/10 dark:bg-white/10">
          <div class="w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin"></div>
        </div>
        <div class="text-xl font-black">{{ size.value }}</div>
        <div class="text-[8px] opacity-60 font-bold uppercase">{{ size.label }}</div>
      </button>
    </div>
    
    <div v-if="isSizeLocked" class="mt-4 p-3 bg-amber-50 dark:bg-amber-900/10 rounded-xl border border-amber-100 dark:border-amber-800/30 flex items-center gap-2">
      <span class="material-symbols-outlined text-amber-600 text-sm">lock</span>
      <p class="text-[10px] font-bold text-amber-700 dark:text-amber-400 uppercase tracking-wider">Size is locked because collection has started.</p>
    </div>
  </div>
</template>

<script setup>
defineProps({
  gownSizes: {
    type: Array,
    required: true
  },
  selectedSize: {
    type: String,
    default: null
  },
  isSubmitting: {
    type: Boolean,
    default: false
  },
  isSizeLocked: {
    type: Boolean,
    required: true
  }
});

defineEmits(['select']);
</script>

<style scoped>
.mesh-gradient {
  background: radial-gradient(circle at 20% 30%, rgba(99, 102, 241, 0.15) 0%, transparent 40%),
              radial-gradient(circle at 80% 70%, rgba(168, 85, 247, 0.15) 0%, transparent 40%);
}
.dark .mesh-gradient {
  background: radial-gradient(circle at 20% 30%, rgba(99, 102, 241, 0.4) 0%, transparent 50%),
              radial-gradient(circle at 80% 70%, rgba(168, 85, 247, 0.4) 0%, transparent 50%);
}
</style>
