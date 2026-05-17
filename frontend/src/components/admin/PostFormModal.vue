<template>
  <div
    v-if="show"
    class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm"
    @click.self="$emit('close')"
  >
    <div class="bg-white dark:bg-gray-800 rounded-xl w-full max-w-2xl max-h-[90vh] overflow-y-auto shadow-2xl border border-white/10">
      <div class="p-6 border-b border-gray-200 dark:border-gray-700 flex justify-between items-center">
        <h2 class="text-xl font-bold text-gray-900 dark:text-white">
          {{ isEditing ? 'Edit Post' : 'New Post' }}
        </h2>
        <button @click="$emit('close')" class="text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-white">
          <span class="material-symbols-outlined">close</span>
        </button>
      </div>

      <form @submit.prevent="$emit('submit')" class="p-6 space-y-4">
        <!-- Title -->
        <div>
          <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Title</label>
          <input
            v-model="form.title"
            type="text"
            required
            maxlength="100"
            class="w-full px-4 py-2 border border-gray-300 dark:border-gray-700 rounded-lg bg-white dark:bg-gray-900 text-gray-900 dark:text-white focus:ring-2 focus:ring-gray-900 dark:focus:ring-white focus:border-transparent outline-none"
            placeholder="Enter post title"
          />
        </div>

        <!-- Summary -->
        <div>
          <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Summary</label>
          <textarea
            v-model="form.summary"
            required
            rows="2"
            maxlength="200"
            class="w-full px-4 py-2 border border-gray-300 dark:border-gray-700 rounded-lg bg-white dark:bg-gray-900 text-gray-900 dark:text-white focus:ring-2 focus:ring-gray-900 dark:focus:ring-white focus:border-transparent outline-none"
            placeholder="Brief summary for the card view"
          ></textarea>
        </div>

        <!-- Content -->
        <div>
          <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Content</label>
          <textarea
            v-model="form.content"
            required
            rows="6"
            class="w-full px-4 py-2 border border-gray-300 dark:border-gray-700 rounded-lg bg-white dark:bg-gray-900 text-gray-900 dark:text-white focus:ring-2 focus:ring-gray-900 dark:focus:ring-white focus:border-transparent font-mono text-sm outline-none"
            placeholder="Full content (Markdown supported)"
          ></textarea>
        </div>

        <!-- Cover Image Upload -->
        <div>
          <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Cover Image</label>
          <div class="space-y-3">
              <!-- Preview -->
              <div v-if="form.coverImage" class="relative group w-full h-48 bg-gray-100/50 dark:bg-gray-800/50 rounded-xl overflow-hidden border border-gray-200/50 dark:border-gray-700/50">
                  <img :src="form.coverImage" alt="Preview" class="w-full h-full object-cover" />
                  <button 
                      @click="form.coverImage = ''"
                      type="button"
                      class="absolute top-2 right-2 p-1.5 bg-red-600 text-white rounded-full opacity-0 group-hover:opacity-100 transition-opacity hover:bg-red-700 animate-fade-in"
                      title="Remove Image"
                  >
                      <span class="material-symbols-outlined text-sm">close</span>
                  </button>
              </div>

              <!-- Upload Input -->
              <div v-else class="flex flex-col items-center justify-center w-full h-48 border-2 border-dashed border-gray-300 dark:border-gray-700 rounded-xl hover:bg-gray-50/50 dark:hover:bg-gray-800/50 transition-colors cursor-pointer relative">
                  <input 
                      type="file" 
                      accept="image/*"
                      @change="$emit('upload', $event)"
                      class="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
                      :disabled="uploading"
                  />
                  <div class="text-center">
                      <div v-if="uploading">
                          <div class="w-8 h-8 border-4 border-gray-300 border-t-blue-600 rounded-full animate-spin mx-auto mb-2"></div>
                          <span class="text-sm text-gray-500 dark:text-gray-400">Uploading...</span>
                      </div>
                      <div v-else>
                          <span class="material-symbols-outlined text-4xl text-gray-400 mb-2">cloud_upload</span>
                          <p class="text-sm font-medium text-gray-700 dark:text-gray-300">Click to upload image</p>
                          <p class="text-xs text-gray-500 dark:text-gray-400 mt-1">PNG, JPG, GIF up to 5MB</p>
                      </div>
                  </div>
              </div>
              
              <!-- Fallback URL Input (Optional) -->
              <div class="relative">
                  <div class="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <span class="material-symbols-outlined text-gray-400 text-sm">link</span>
                  </div>
                   <input
                    v-model="form.coverImage"
                    type="text"
                    class="w-full pl-10 pr-4 py-2 text-sm border border-gray-300 dark:border-gray-700 rounded-lg bg-white dark:bg-gray-900 text-gray-900 dark:text-white focus:ring-2 focus:ring-gray-900 dark:focus:ring-white focus:border-transparent outline-none"
                    placeholder="Or enter image URL here..."
                  />
              </div>
          </div>
        </div>

        <div class="flex justify-end gap-3 pt-4">
          <button
            type="button"
            @click="$emit('close')"
            class="px-4 py-2 text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors"
          >
            Cancel
          </button>
          <button
            type="submit"
            :disabled="saving"
            class="px-6 py-2 bg-gray-900 dark:bg-white text-white dark:text-gray-900 font-medium rounded-lg hover:bg-gray-800 dark:hover:bg-gray-100 transition-colors disabled:opacity-50 flex items-center gap-2"
          >
            <div v-if="saving" class="w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin"></div>
            {{ isEditing ? 'Update Post' : 'Publish Post' }}
          </button>
        </div>
      </form>
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue';

const props = defineProps({
  show: {
    type: Boolean,
    required: true
  },
  isEditing: {
    type: Boolean,
    default: false
  },
  saving: {
    type: Boolean,
    default: false
  },
  uploading: {
    type: Boolean,
    default: false
  },
  modelValue: {
    type: Object,
    required: true
  }
});

const emit = defineEmits(['update:modelValue', 'close', 'submit', 'upload']);

const form = computed({
  get: () => props.modelValue,
  set: (val) => emit('update:modelValue', val)
});
</script>
