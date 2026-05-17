<template>
  <div class="space-y-6 animate-fade-in">
    <div class="text-center">
      <h3 class="text-xl font-bold text-black dark:text-white mb-2">Upload Payment Receipt</h3>
      <p class="text-sm text-gray-500 dark:text-gray-400">Please upload a screenshot of your successful bank transfer for verification by staff.</p>
    </div>

    <!-- Upload Area -->
    <div 
      class="relative border-2 border-dashed rounded-2xl p-8 text-center transition-all cursor-pointer group"
      :class="receiptPreview 
        ? 'border-emerald-400 bg-emerald-50/50 dark:bg-emerald-900/10' 
        : 'border-gray-200 dark:border-white/10 hover:border-purple-400 hover:bg-gray-50 dark:hover:bg-white/5'"
      @click="$refs.receiptInput.click()"
      @dragover.prevent="isDragging = true"
      @dragleave.prevent="isDragging = false"
      @drop.prevent="handleDrop"
    >
      <input 
        ref="receiptInput" 
        type="file" 
        accept="image/*" 
        class="hidden" 
        @change="$emit('file-select', $event)" 
      />

      <!-- Preview -->
      <div v-if="receiptPreview" class="space-y-4">
        <img :src="receiptPreview" alt="Receipt Preview" class="max-h-64 mx-auto rounded-xl shadow-md border border-gray-200 dark:border-white/20" />
        <div class="flex items-center justify-center gap-2 text-emerald-600 dark:text-emerald-400">
          <span class="material-symbols-outlined">check_circle</span>
          <span class="font-bold text-sm">{{ receiptFile?.name }}</span>
        </div>
        <p class="text-xs text-gray-400">Click to change image</p>
      </div>

      <!-- Empty State -->
      <div v-else class="space-y-3">
        <div class="w-16 h-16 rounded-2xl bg-gray-50 dark:bg-white/5 flex items-center justify-center mx-auto group-hover:scale-110 transition-transform">
          <span class="material-symbols-outlined text-3xl text-gray-400 group-hover:text-purple-500 transition-colors">cloud_upload</span>
        </div>
        <p class="font-bold text-black dark:text-white">Drag & drop your receipt here</p>
        <p class="text-sm text-gray-400">or click to browse • JPG, PNG, WebP supported</p>
      </div>
    </div>

    <!-- Action Buttons -->
    <div class="space-y-3">
      <button 
        @click="$emit('submit')"
        :disabled="!receiptFile || isUploading"
        class="w-full py-3.5 bg-gradient-to-r from-emerald-600 to-teal-600 hover:brightness-110 disabled:opacity-50 disabled:cursor-not-allowed text-white font-bold rounded-xl shadow-lg transition-all flex items-center justify-center gap-2 transform active:scale-[0.98]"
      >
        <div v-if="isUploading" class="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
        <span class="material-symbols-outlined text-lg" v-else>send</span>
        <span>{{ isUploading ? 'Uploading & Submitting...' : 'Submit for Review' }}</span>
      </button>

      <button 
        @click="$emit('back')"
        class="w-full text-gray-400 hover:text-black dark:hover:text-white text-sm transition-colors py-2 flex items-center justify-center gap-1"
      >
        <span class="material-symbols-outlined text-base">arrow_back</span>
        Back to QR Code
      </button>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue';

defineProps({
  receiptPreview: {
    type: String,
    default: null
  },
  receiptFile: {
    type: Object,
    default: null
  },
  isUploading: {
    type: Boolean,
    required: true
  }
});

const emit = defineEmits(['file-select', 'drop-file', 'submit', 'back']);

const receiptInput = ref(null);
const isDragging = ref(false);

const handleDrop = (event) => {
  isDragging.value = false;
  emit('drop-file', event);
};
</script>
