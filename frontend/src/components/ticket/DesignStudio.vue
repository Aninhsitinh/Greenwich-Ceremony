<template>
  <!-- Design Studio (Collapsible) -->
  <div class="glass-card border-transparent overflow-hidden">
     <button @click="$emit('update:showStudio', !showStudio)" class="w-full p-4 flex items-center justify-between hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors">
        <div class="flex items-center gap-3">
           <span class="material-symbols-outlined text-indigo-500">palette</span>
           <span class="font-black text-sm uppercase tracking-widest text-gray-700 dark:text-gray-300">Customize Your Ticket Style</span>
        </div>
        <span class="material-symbols-outlined transition-transform duration-300" :class="showStudio ? 'rotate-180' : ''">expand_more</span>
     </button>
     
     <div v-show="showStudio" class="p-6 pt-0 border-t border-gray-100 dark:border-gray-700 space-y-6">
        <div class="grid grid-cols-1 md:grid-cols-3 gap-8 pt-6">
           <!-- Step 1: Background Art -->
           <div class="space-y-4">
               <div class="flex items-center justify-between">
                   <h4 class="text-xs font-black uppercase tracking-widest text-gray-400">1. Background Art</h4>
                   <button v-if="customBgImage" @click="$emit('removeBgImage')" class="text-[10px] font-bold text-red-500 uppercase">Remove</button>
               </div>
               <button @click="triggerBgInput" class="w-full p-4 rounded-2xl border-2 border-dashed border-gray-200 dark:border-gray-700 hover:border-indigo-500 hover:bg-indigo-50/50 transition-all text-sm font-bold text-gray-500 flex flex-col items-center gap-2">
                  <span class="material-symbols-outlined text-2xl">add_photo_alternate</span>
                  {{ customBgImage ? 'Change Art' : 'Upload Background Image' }}
               </button>
               <input type="file" ref="bgInput" class="hidden" accept="image/*" @change="$emit('bgImageUpload', $event)" />
           </div>

           <!-- Step 2: QR Style -->
           <div class="space-y-4">
               <h4 class="text-xs font-black uppercase tracking-widest text-gray-400">2. QR Customization</h4>
               <div class="grid grid-cols-2 gap-3">
                  <select 
                    :value="qrPattern" 
                    @change="$emit('update:qrPattern', $event.target.value)"
                    class="w-full p-3 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-xs font-bold"
                  >
                     <option value="square">Classic Pattern</option>
                     <option value="dots">Modern Dots</option>
                     <option value="rounded">Rounded Style</option>
                     <option value="classy">Classy Flow</option>
                  </select>
                  <div class="p-2 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl flex items-center justify-between px-4">
                     <span class="text-[10px] font-black uppercase text-gray-400">Color</span>
                     <input 
                       type="color" 
                       :value="qrColor" 
                       @input="$emit('update:qrColor', $event.target.value)"
                       class="w-6 h-6 rounded-lg cursor-pointer bg-transparent border-none" 
                     />
                  </div>
               </div>
               <button @click="$emit('resetQrStyle')" class="text-[10px] font-black uppercase tracking-widest text-gray-400 hover:text-indigo-500 transition-colors w-full text-center">Reset Design</button>
           </div>

           <!-- Step 3: Royal Border -->
           <div class="space-y-4">
               <h4 class="text-xs font-black uppercase tracking-widest text-gray-400">3. Royal Border</h4>
               <div class="grid grid-cols-1 gap-3">
                  <select 
                    :value="borderStyle" 
                    @change="$emit('update:borderStyle', $event.target.value)"
                    class="w-full p-3 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-xs font-bold"
                  >
                     <option value="none">Standard Border</option>
                     <option value="gold-baroque">Gold Baroque Ornament</option>
                  </select>
               </div>
           </div>
        </div>
     </div>
  </div>
</template>

<script setup>
import { ref } from 'vue';

defineProps({
  showStudio: {
    type: Boolean,
    required: true
  },
  customBgImage: {
    type: String,
    default: null
  },
  qrPattern: {
    type: String,
    required: true
  },
  qrColor: {
    type: String,
    required: true
  },
  borderStyle: {
    type: String,
    default: 'none'
  }
});

defineEmits([
  'update:showStudio',
  'update:qrPattern',
  'update:qrColor',
  'update:borderStyle',
  'removeBgImage',
  'resetQrStyle',
  'bgImageUpload'
]);

const bgInput = ref(null);

const triggerBgInput = () => {
  if (bgInput.value) {
    bgInput.value.click();
  }
};
</script>
