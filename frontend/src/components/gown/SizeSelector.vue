<template>
  <div class="glass-card p-5 sm:p-8 border-transparent relative overflow-hidden bg-white/90 dark:bg-slate-900/60 shadow-2xl backdrop-blur-xl">
    <div class="absolute inset-0 mesh-gradient opacity-5 dark:opacity-20 -z-10"></div>
    
    <div class="flex items-center gap-4 mb-8">
      <div class="w-12 h-12 rounded-2xl bg-indigo-500/10 flex items-center justify-center border border-indigo-500/20 shadow-sm animate-pulse-slow">
        <span class="material-symbols-outlined text-indigo-600 dark:text-indigo-400">straighten</span>
      </div>
      <div>
        <h2 class="text-xl font-black text-slate-800 dark:text-white uppercase tracking-tighter">{{ $t('student.select_size') }}</h2>
        <p class="text-[10px] text-slate-400 font-black uppercase tracking-widest pl-0.5">{{ $t('student.size_guide') }}</p>
      </div>
    </div>

    <!-- Main Grid layout (Size options + Dynamic Graphic panel) -->
    <div class="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
      
      <!-- Left: Size Selector 3D buttons (Col-7) -->
      <div class="lg:col-span-7 flex flex-col justify-between space-y-6">
        <div>
          <p class="text-xs font-black text-slate-400 uppercase tracking-wider mb-4">{{ $t('student.gown_view.available_sizes') }}</p>
          <div class="grid grid-cols-3 md:grid-cols-5 gap-4">
            <button
              v-for="size in gownSizes"
              :key="size.value"
              @click="$emit('select', size.value)"
              :disabled="isSubmitting || isSizeLocked"
              :class="[
                'p-4 rounded-2xl border font-mono text-center relative overflow-hidden transition-all duration-150',
                selectedSize === size.value
                  ? 'btn-3d btn-3d-selected bg-gradient-to-br from-amber-400 to-amber-500 border-amber-300 text-slate-950 font-black shadow-[inset_0_3px_5px_rgba(0,0,0,0.15)]'
                  : 'btn-3d bg-slate-50 dark:bg-slate-950/60 border-slate-200 dark:border-white/10 text-slate-500 dark:text-slate-400 hover:border-indigo-500 dark:hover:border-indigo-400 hover:text-indigo-600 dark:hover:text-indigo-400',
                isSizeLocked ? 'cursor-not-allowed opacity-50 grayscale' : ''
              ]"
            >
              <div v-if="isSubmitting && selectedSize === size.value" class="absolute inset-0 flex items-center justify-center bg-black/5 dark:bg-white/5">
                <div class="w-4 h-4 border-2 border-slate-950 dark:border-white border-t-transparent rounded-full animate-spin"></div>
              </div>
              <div class="text-2xl font-black">{{ size.value }}</div>
              <div class="text-[9px] opacity-75 font-black uppercase tracking-wider mt-1">{{ size.label }}</div>
            </button>
          </div>
        </div>

        <!-- Height & Weight table guide -->
        <div class="p-5 rounded-2xl bg-slate-50 dark:bg-slate-950/30 border border-slate-100 dark:border-white/5 space-y-4">
          <p class="text-xs font-black text-slate-400 uppercase tracking-widest flex items-center gap-1.5">
            <span class="material-symbols-outlined text-sm">info</span>
            {{ $t('student.gown_view.size_ref_chart') }}
          </p>
          <div class="grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs font-mono">
            <div v-for="(detail, sizeKey) in sizeDetails" :key="sizeKey" 
              class="p-3 rounded-xl border transition-all duration-300"
              :class="selectedSize === sizeKey 
                ? 'bg-amber-500/15 border-amber-550/40 shadow-[0_0_10px_rgba(245,158,11,0.15)] scale-105' 
                : 'bg-white/60 dark:bg-slate-900/20 border-slate-200/60 dark:border-white/5'"
            >
              <p class="text-sm font-black text-slate-800 dark:text-slate-200 mb-1">Size {{ sizeKey }}</p>
              <p class="text-[10px] text-slate-600 dark:text-slate-400 font-medium">📏 {{ detail.height }}</p>
              <p class="text-[10px] text-slate-600 dark:text-slate-400 font-medium">⚖️ {{ detail.weight }}</p>
            </div>
          </div>
        </div>
        
        <div v-if="isSizeLocked" class="p-4 bg-amber-500/10 rounded-2xl border border-amber-500/25 flex items-center gap-3">
          <span class="material-symbols-outlined text-amber-500 text-lg animate-pulse">lock</span>
          <p class="text-xs font-bold text-amber-600 dark:text-amber-400 uppercase tracking-wider">{{ $t('student.gown_view.size_locked') }}</p>
        </div>
      </div>

      <!-- Right: Dynamic Gown Graphic & Details Panel (Col-5) -->
      <div class="lg:col-span-5 flex flex-col justify-center items-center p-6 rounded-3xl bg-slate-50 dark:bg-slate-950/40 border border-slate-100 dark:border-white/5 relative">
        <div class="absolute inset-0 bg-gradient-to-tr from-indigo-500/5 to-transparent pointer-events-none rounded-3xl"></div>
        
        <div class="h-44 flex items-end justify-center w-full mb-6 overflow-visible relative">
          <!-- Stand base for gown -->
          <div class="absolute bottom-0 w-24 h-1 bg-slate-300 dark:bg-slate-800 rounded-full"></div>
          
          <!-- Vector Gown Icon -->
          <svg viewBox="0 0 100 100" class="w-36 h-36 text-indigo-600 dark:text-indigo-400" :style="gownGraphicStyle">
            <!-- Graduation Cap -->
            <path d="M 50 12 L 82 25 L 50 38 L 18 25 Z" fill="currentColor" opacity="0.85"/>
            <rect x="44" y="27" width="12" height="7" fill="currentColor" opacity="0.95"/>
            <path d="M 72 25 L 72 43 C 72 45, 71 46, 69 46" stroke="currentColor" stroke-width="1.8" fill="none" opacity="0.75"/>
            <!-- Gown Body -->
            <path d="M 36 44 L 50 49 L 64 44 L 75 85 L 25 85 Z" fill="currentColor" opacity="0.9"/>
            <!-- Golden V-Neck Sash representing Greenwich excellence -->
            <path d="M 39 44 L 50 56 L 61 44 L 50 48 Z" fill="#fbbf24"/>
          </svg>
        </div>

        <!-- Spec indicators -->
        <div class="w-full text-center space-y-2">
          <template v-if="selectedSize && sizeDetails[selectedSize]">
            <p class="text-sm font-black text-slate-800 dark:text-white uppercase tracking-widest">{{ $t('student.gown_view.gown_spec', { size: selectedSize }) }}</p>
            <div class="flex justify-center gap-3 mt-1.5 flex-wrap">
              <span class="px-3 py-1 bg-indigo-500/10 border border-indigo-500/20 text-indigo-750 dark:text-indigo-400 text-xs font-black rounded-lg">
                {{ $t('student.gown_view.height', { val: sizeDetails[selectedSize].height }) }}
              </span>
              <span class="px-3 py-1 bg-amber-500/10 border border-amber-500/20 text-amber-800 dark:text-amber-400 text-xs font-black rounded-lg">
                {{ $t('student.gown_view.weight', { val: sizeDetails[selectedSize].weight }) }}
              </span>
            </div>
            <div class="flex justify-center gap-3 text-[10px] font-mono text-slate-500 dark:text-slate-400">
              <span>{{ $t('student.gown_view.length', { val: sizeDetails[selectedSize].length }) }}</span>
              <span>•</span>
              <span>{{ $t('student.gown_view.chest', { val: sizeDetails[selectedSize].chest }) }}</span>
            </div>
          </template>
          <template v-else>
            <p class="text-xs font-black text-slate-400 uppercase tracking-wider">{{ $t('student.gown_view.no_size_selected') }}</p>
            <p class="text-[10px] text-slate-500 max-w-[200px] mx-auto leading-relaxed">{{ $t('student.gown_view.no_size_desc') }}</p>
          </template>
        </div>
      </div>

    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue';

const props = defineProps({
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

const sizeDetails = {
  'S': { height: '150 - 159 cm', weight: '40 - 52 kg', length: '105 cm', chest: '110 cm' },
  'M': { height: '160 - 169 cm', weight: '53 - 65 kg', length: '112 cm', chest: '116 cm' },
  'L': { height: '170 - 179 cm', weight: '66 - 78 kg', length: '120 cm', chest: '122 cm' },
  'XL': { height: '180 - 189 cm', weight: '79 - 90 kg', length: '127 cm', chest: '128 cm' },
  'XXL': { height: '190+ cm', weight: '91+ kg', length: '135 cm', chest: '134 cm' }
};

const gownGraphicStyle = computed(() => {
  const scaleMap = {
    'S': 'scale(0.84)',
    'M': 'scale(0.92)',
    'L': 'scale(1.0)',
    'XL': 'scale(1.08)',
    'XXL': 'scale(1.16)'
  };
  const scale = scaleMap[props.selectedSize] || 'scale(0.85)';
  return {
    transform: scale,
    transition: 'transform 0.4s cubic-bezier(0.34, 1.56, 0.64, 1)',
    transformOrigin: 'bottom center'
  };
});
</script>

<style scoped>
.mesh-gradient {
  background: radial-gradient(circle at 20% 30%, rgba(99, 102, 241, 0.05) 0%, transparent 40%),
              radial-gradient(circle at 80% 70%, rgba(168, 85, 247, 0.05) 0%, transparent 40%);
}
.dark .mesh-gradient {
  background: radial-gradient(circle at 20% 30%, rgba(99, 102, 241, 0.25) 0%, transparent 50%),
              radial-gradient(circle at 80% 70%, rgba(168, 85, 247, 0.25) 0%, transparent 50%);
}

.animate-pulse-slow {
  animation: pulse 4s cubic-bezier(0.4, 0, 0.6, 1) infinite;
}

/* 3D Button raised layout */
.btn-3d {
  transform: translateY(-4px);
  box-shadow: 0 4px 0 rgba(0, 0, 0, 0.1);
}
.btn-3d:active {
  transform: translateY(-1px);
  box-shadow: 0 1px 0 rgba(0, 0, 0, 0.1);
}
.btn-3d-selected {
  transform: translateY(0px) !important;
  box-shadow: inset 0 2px 4px rgba(0, 0, 0, 0.15) !important;
}

.dark .btn-3d {
  box-shadow: 0 4px 0 rgba(0, 0, 0, 0.4);
}
.dark .btn-3d:active {
  box-shadow: 0 1px 0 rgba(0, 0, 0, 0.4);
}
.dark .btn-3d-selected {
  box-shadow: inset 0 3px 5px rgba(0, 0, 0, 0.5) !important;
}
</style>
