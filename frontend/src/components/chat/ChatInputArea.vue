<template>
  <div class="p-4 bg-white dark:bg-gray-800 border-t border-gray-200 dark:border-gray-700">
    <form @submit.prevent="$emit('send')" class="flex gap-3">
      <input
        :value="modelValue"
        @input="onInput"
        type="text"
        :placeholder="$t('student.chat_view.type_message')"
        class="flex-1 px-4 py-3 bg-gray-100 dark:bg-gray-700 border-transparent rounded-xl focus:bg-white dark:focus:bg-gray-600 focus:ring-2 focus:ring-primary transition-all dark:text-white"
      />
      <button
        type="submit"
        :disabled="!modelValue.trim()"
        class="px-6 py-3 bg-primary text-white rounded-xl font-semibold hover:bg-primary/90 disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-sm flex items-center justify-center"
      >
        <span class="material-symbols-outlined">send</span>
      </button>
    </form>
  </div>
</template>

<script setup>
defineProps({
  modelValue: {
    type: String,
    required: true
  }
});

const emit = defineEmits(['update:modelValue', 'typing', 'send']);

const onInput = (e) => {
  emit('update:modelValue', e.target.value);
  emit('typing');
};
</script>
