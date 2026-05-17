<template>
  <div class="glass-card p-12 text-center border-transparent relative overflow-hidden bg-white dark:bg-black shadow-2xl">
     <div class="absolute inset-0 mesh-gradient opacity-10 dark:opacity-30 -z-10"></div>
     <div class="w-24 h-24 rounded-full bg-emerald-500 text-white flex items-center justify-center mx-auto mb-6 shadow-2xl shadow-emerald-500/30">
        <span class="material-symbols-outlined text-5xl">check_circle</span>
     </div>
     <h2 class="text-3xl font-black text-black dark:text-white uppercase tracking-tighter mb-2">All Items Collected!</h2>
     <p class="text-gray-500 dark:text-gray-400 max-w-sm mx-auto mb-8 font-black uppercase text-[10px] tracking-widest">You have successfully received your gown, wristband, and invitation.</p>
     <button @click="$router.push('/student/dashboard')" class="px-8 py-3 bg-black dark:bg-white text-white dark:text-black rounded-2xl font-black uppercase tracking-widest text-xs hover:scale-105 transition-transform shadow-xl">
       Back to Dashboard
     </button>
  </div>
</template>

<script setup>
// No props needed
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
