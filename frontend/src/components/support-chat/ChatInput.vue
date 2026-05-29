<template>
  <div class="p-3 bg-white dark:bg-gray-800 border-t border-gray-200 dark:border-gray-700 flex items-end gap-2">
    <!-- Action Icons -->
    <button type="button" class="p-2 text-primary hover:bg-gray-100 dark:hover:bg-gray-700 rounded-full transition-colors flex-shrink-0 flex items-center justify-center cursor-pointer border-none bg-transparent">
      <span class="material-symbols-outlined text-[24px]">add_circle</span>
    </button>
    <button type="button" class="p-2 text-primary hover:bg-gray-100 dark:hover:bg-gray-700 rounded-full transition-colors flex-shrink-0 flex items-center justify-center cursor-pointer border-none bg-transparent">
      <span class="material-symbols-outlined text-[24px]">image</span>
    </button>
    <button type="button" class="p-2 text-primary hover:bg-gray-100 dark:hover:bg-gray-700 rounded-full transition-colors flex-shrink-0 flex items-center justify-center cursor-pointer border-none bg-transparent hidden sm:flex">
      <span class="material-symbols-outlined text-[24px]">sticky_note_2</span>
    </button>

    <form @submit.prevent="$emit('submit')" class="flex-1 relative flex items-center">
      <input
        :value="newMessage"
        @input="$emit('update:newMessage', $event.target.value)"
        type="text"
        :placeholder="$t('staff.chat_view.type_message')"
        @keydown="$emit('typing')"
        class="w-full pl-4 pr-10 py-2.5 bg-gray-100 dark:bg-gray-700 border-transparent rounded-full focus:bg-gray-100 dark:focus:bg-gray-600 focus:outline-none transition-colors text-sm dark:text-white placeholder-gray-500"
      />
      <button type="button" class="absolute right-2 p-1.5 text-primary rounded-full hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors flex items-center justify-center cursor-pointer border-none bg-transparent">
        <span class="material-symbols-outlined text-[20px]">mood</span>
      </button>
    </form>
    
    <button
      @click="$emit('submit')"
      :disabled="!newMessage.trim()"
      class="p-2 text-primary hover:bg-gray-100 dark:hover:bg-gray-700 rounded-full disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex-shrink-0 flex items-center justify-center cursor-pointer border-none bg-transparent"
    >
      <span v-if="newMessage.trim()" class="material-symbols-outlined text-[24px]">send</span>
      <span v-else class="material-symbols-outlined text-[24px]">thumb_up</span>
    </button>
  </div>
</template>

<script setup>
defineProps({
  newMessage: {
    type: String,
    required: true
  }
});

defineEmits(['submit', 'update:newMessage', 'typing']);
</script>
