<template>
  <div class="p-4 bg-white dark:bg-gray-800 border-t border-gray-200 dark:border-gray-700">
    <form @submit.prevent="$emit('submit')" class="flex gap-3">
      <input
        :value="newMessage"
        @input="$emit('update:newMessage', $event.target.value)"
        type="text"
        :placeholder="$t('staff.chat_view.type_message')"
        @keydown="$emit('typing')"
        class="flex-1 px-4 py-3 bg-gray-100 dark:bg-gray-700 border-transparent rounded-xl focus:bg-white dark:focus:bg-gray-600 focus:ring-2 focus:ring-primary transition-all dark:text-white"
      />
      <button
        type="submit"
        :disabled="!newMessage.trim()"
        class="px-6 py-3 bg-primary text-white rounded-xl font-semibold hover:bg-primary/90 disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-sm flex items-center justify-center"
      >
        <span class="material-symbols-outlined">send</span>
      </button>
    </form>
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
