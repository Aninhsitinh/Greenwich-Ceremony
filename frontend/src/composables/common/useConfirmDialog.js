import { ref } from 'vue';

// Global shared state for the confirm dialog
const isVisible = ref(false);
const title = ref('');
const message = ref('');
const confirmLabel = ref('Confirm');
const cancelLabel = ref('Cancel');
const variant = ref('danger'); // 'danger' | 'warning' | 'info'
let resolvePromise = null;

export function useConfirmDialog() {
  const confirm = (options = {}) => {
    title.value = options.title || 'Are you sure?';
    message.value = options.message || 'This action cannot be undone.';
    confirmLabel.value = options.confirmLabel || 'Confirm';
    cancelLabel.value = options.cancelLabel || 'Cancel';
    variant.value = options.variant || 'danger';
    isVisible.value = true;

    return new Promise((resolve) => {
      resolvePromise = resolve;
    });
  };

  const handleConfirm = () => {
    isVisible.value = false;
    if (resolvePromise) resolvePromise(true);
  };

  const handleCancel = () => {
    isVisible.value = false;
    if (resolvePromise) resolvePromise(false);
  };

  return {
    isVisible,
    title,
    message,
    confirmLabel,
    cancelLabel,
    variant,
    confirm,
    handleConfirm,
    handleCancel
  };
}
