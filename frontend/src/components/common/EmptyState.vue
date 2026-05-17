<template>
  <div class="glass-card flex flex-col items-center justify-center p-12 text-center rounded-3xl border-transparent shadow-sm hover:shadow-glow transition-all duration-500 overflow-hidden relative group min-h-[300px]">
      <div class="absolute inset-0 bg-gradient-to-br from-gray-50/50 to-transparent dark:from-white/5 dark:to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none"></div>
      
      <div class="w-20 h-20 rounded-2xl flex items-center justify-center mb-6 shadow-lg shadow-gray-200 dark:shadow-black/50 transition-transform duration-700 group-hover:scale-110 group-hover:-translate-y-2 relative z-10" :class="iconBgClass">
          <span class="material-symbols-outlined text-4xl text-white">{{ icon }}</span>
      </div>
      
      <h3 class="text-2xl font-black text-gray-900 dark:text-white mb-2 tracking-tight relative z-10">{{ title }}</h3>
      <p class="text-sm text-gray-500 dark:text-gray-400 font-medium max-w-sm relative z-10">{{ description }}</p>
      
      <div v-if="$slots.action" class="mt-8 relative z-10">
          <slot name="action"></slot>
      </div>
  </div>
</template>

<script setup>
defineProps({
    icon: {
        type: String,
        default: 'inbox'
    },
    title: {
        type: String,
        default: 'No Data Found'
    },
    description: {
        type: String,
        default: 'There is nothing to display here at the moment.'
    },
    iconBgClass: {
        type: String,
        default: 'bg-gradient-to-br from-gray-400 to-gray-500'
    }
});
</script>
