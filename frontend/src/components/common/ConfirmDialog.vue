<template>
  <Teleport to="body">
    <Transition name="confirm-fade">
      <div v-if="isVisible" class="fixed inset-0 z-[9999] flex items-center justify-center p-4" @click.self="handleCancel">
        <!-- Backdrop -->
        <div class="absolute inset-0 bg-black/50 backdrop-blur-sm"></div>

        <!-- Dialog -->
        <div class="relative w-full max-w-sm bg-white dark:bg-gray-900 rounded-2xl shadow-2xl border border-gray-200 dark:border-gray-700 overflow-hidden animate-scale-in">
          <!-- Icon Header -->
          <div class="flex justify-center pt-6 pb-2">
            <div :class="[
              'w-14 h-14 rounded-full flex items-center justify-center',
              variant === 'danger' ? 'bg-red-100 dark:bg-red-900/30' :
              variant === 'warning' ? 'bg-amber-100 dark:bg-amber-900/30' :
              'bg-blue-100 dark:bg-blue-900/30'
            ]">
              <span :class="[
                'material-symbols-outlined text-3xl',
                variant === 'danger' ? 'text-red-600 dark:text-red-400' :
                variant === 'warning' ? 'text-amber-600 dark:text-amber-400' :
                'text-blue-600 dark:text-blue-400'
              ]">
                {{ variant === 'danger' ? 'warning' : variant === 'warning' ? 'help' : 'info' }}
              </span>
            </div>
          </div>

          <!-- Content -->
          <div class="px-6 pb-2 text-center">
            <h3 class="text-lg font-black text-gray-900 dark:text-white mb-1">{{ title }}</h3>
            <p class="text-sm text-gray-500 dark:text-gray-400 leading-relaxed">{{ message }}</p>
          </div>

          <!-- Actions -->
          <div class="flex gap-3 p-5">
            <button
              @click="handleCancel"
              class="flex-1 px-4 py-2.5 border border-gray-200 dark:border-gray-700 text-gray-700 dark:text-gray-300 rounded-xl font-bold text-sm hover:bg-gray-50 dark:hover:bg-gray-800 transition-all active:scale-[0.97]"
            >
              {{ cancelLabel }}
            </button>
            <button
              @click="handleConfirm"
              :class="[
                'flex-1 px-4 py-2.5 text-white rounded-xl font-bold text-sm transition-all active:scale-[0.97] shadow-lg',
                variant === 'danger' ? 'bg-red-600 hover:bg-red-500 shadow-red-500/20' :
                variant === 'warning' ? 'bg-amber-600 hover:bg-amber-500 shadow-amber-500/20' :
                'bg-blue-600 hover:bg-blue-500 shadow-blue-500/20'
              ]"
            >
              {{ confirmLabel }}
            </button>
          </div>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>

<script setup>
import { useConfirmDialog } from '@/composables/common/useConfirmDialog';

const { isVisible, title, message, confirmLabel, cancelLabel, variant, handleConfirm, handleCancel } = useConfirmDialog();
</script>

<style scoped>
.confirm-fade-enter-active,
.confirm-fade-leave-active {
  transition: opacity 0.2s ease;
}
.confirm-fade-enter-from,
.confirm-fade-leave-to {
  opacity: 0;
}

@keyframes scale-in {
  0% { transform: scale(0.92); opacity: 0; }
  100% { transform: scale(1); opacity: 1; }
}
.animate-scale-in {
  animation: scale-in 0.2s ease-out;
}
</style>
