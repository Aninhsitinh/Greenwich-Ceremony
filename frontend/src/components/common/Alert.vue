<template>
  <div
    v-if="show"
    :class="['p-4 rounded-lg border-l-4 mb-4', typeClasses]"
    role="alert"
  >
    <div class="flex items-start gap-3">
      <span class="material-symbols-outlined flex-shrink-0 text-xl">{{ icon }}</span>
      <div class="flex-1 min-w-0">
        <p v-if="title" class="font-semibold mb-1">{{ title }}</p>
        <!-- Support both slot (inline text) and :message prop -->
        <slot>
          <p v-if="message" class="text-sm">{{ message }}</p>
        </slot>
      </div>
      <button
        v-if="dismissible"
        @click="$emit('close')"
        class="text-current opacity-70 hover:opacity-100 transition-opacity flex-shrink-0"
      >
        <span class="material-symbols-outlined text-lg">close</span>
      </button>
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue';

const props = defineProps({
  type: {
    type: String,
    default: 'info',
    validator: (value) => ['info', 'success', 'warning', 'error'].includes(value)
  },
  // 'variant' is an alias for 'type' — supports both usages
  variant: {
    type: String,
    default: null
  },
  title: String,
  message: {
    type: String,
    default: ''
  },
  dismissible: {
    type: Boolean,
    default: true
  },
  show: {
    type: Boolean,
    default: true
  }
});

defineEmits(['close']);

const resolvedType = computed(() => props.variant || props.type || 'info');

const typeClasses = computed(() => {
  const classes = {
    info:    'bg-blue-50   dark:bg-blue-950   border-blue-500  text-blue-900  dark:text-white',
    success: 'bg-green-50  dark:bg-green-950  border-green-500 text-green-900 dark:text-white',
    warning: 'bg-yellow-50 dark:bg-yellow-950 border-yellow-500 text-yellow-900 dark:text-white',
    error:   'bg-red-50    dark:bg-red-950    border-red-500   text-red-900   dark:text-white'
  };
  return classes[resolvedType.value] || classes.info;
});

const icon = computed(() => {
  const icons = {
    info: 'info',
    success: 'check_circle',
    warning: 'warning',
    error: 'error'
  };
  return icons[resolvedType.value] || 'info';
});
</script>
