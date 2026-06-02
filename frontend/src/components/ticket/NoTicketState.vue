<template>
  <div class="glass-card p-12 text-center border-transparent hover-lift">
    <div class="w-20 h-20 bg-primary/10 rounded-3xl flex items-center justify-center mx-auto mb-6 transform rotate-12">
      <span class="material-symbols-outlined text-4xl text-primary">confirmation_number</span>
    </div>
    
    <h2 class="text-2xl font-extrabold text-gray-900 dark:text-white mb-2 font-display">No Ticket Found</h2>
    <p class="text-gray-500 dark:text-gray-400 mb-8 max-w-md mx-auto">
      Generate your digital graduation ticket to access the ceremony.
    </p>
    
    <button 
      @click="$emit('generate')" 
      :disabled="generating" 
      class="btn btn-primary"
    >
      <div v-if="generating" class="spinner"></div>
      <template v-else>
        <span class="material-symbols-outlined">qr_code_2</span>
        <span>Generate Ticket Now</span>
      </template>
    </button>
  </div>
</template>

<script setup>
defineProps({
  generating: {
    type: Boolean,
    default: false
  }
});
defineEmits(['generate']);
</script>
