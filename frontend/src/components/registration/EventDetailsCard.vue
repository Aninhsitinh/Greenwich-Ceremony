<template>
  <div class="bg-white dark:bg-black rounded-lg border border-gray-100 dark:border-white/10 overflow-hidden sticky top-24 shadow-sm">
    <div class="bg-gray-900 dark:bg-gray-700 h-32 relative flex items-center justify-center overflow-hidden">
       <div class="absolute inset-0 opacity-10" style="background-image: radial-gradient(circle at 2px 2px, white 1px, transparent 0); background-size: 20px 20px;"></div>
       <span class="material-symbols-outlined text-gray-700 dark:text-gray-600 text-8xl absolute -bottom-4 -right-4 transform rotate-12">school</span>
       <div class="relative z-10 text-center">
         <div class="w-16 h-16 bg-white rounded-full flex items-center justify-center mx-auto mb-2 shadow-lg">
           <img src="@/assets/images/Icon-Truong-Dai-hoc-Greenwich-Viet-Nam.webp" alt="Logo" class="w-10 h-10 object-contain" />
         </div>
       </div>
    </div>
    
    <div class="p-6">
      <h2 class="text-xl font-bold text-black dark:text-white text-center mb-1">Graduation {{ ceremonyYear }}</h2>
      <p class="text-sm text-gray-500 text-center mb-6">University of Greenwich</p>
      
      <div class="space-y-4">
        <div class="flex items-start gap-3">
          <span class="material-symbols-outlined text-gray-400">calendar_month</span>
          <div>
            <p class="text-xs font-bold text-gray-500 uppercase tracking-wider">Date</p>
            <p class="font-semibold text-black dark:text-white">{{ settings?.ceremonyDate ? new Date(settings.ceremonyDate).toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' }) : 'Loading...' }}</p>
          </div>
        </div>
        
        <div class="flex items-start gap-3">
          <span class="material-symbols-outlined text-gray-400">schedule</span>
          <div>
            <p class="text-xs font-bold text-gray-500 uppercase tracking-wider">Time</p>
            <p class="font-semibold text-black dark:text-white">{{ settings?.ceremonyDate ? new Date(settings.ceremonyDate).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }) : 'Loading...' }}</p>
          </div>
        </div>
        
        <div class="flex items-start gap-3">
          <span class="material-symbols-outlined text-gray-400">location_on</span>
          <div>
            <p class="text-xs font-bold text-gray-500 uppercase tracking-wider">Venue</p>
            <p class="font-semibold text-black dark:text-white">{{ settings?.ceremonyLocation || 'Loading...' }}</p>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
defineProps({
  ceremonyYear: {
    type: [String, Number],
    required: true
  },
  settings: {
    type: Object,
    default: null
  }
});
</script>
