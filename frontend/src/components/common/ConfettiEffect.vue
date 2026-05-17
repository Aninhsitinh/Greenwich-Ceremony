<template>
  <!-- Invisible overlay that triggers confetti, emits done when finished -->
  <Teleport to="body">
    <canvas ref="confettiCanvas" class="fixed inset-0 pointer-events-none z-[9999] w-full h-full"></canvas>
  </Teleport>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import confetti from 'canvas-confetti';

const props = defineProps({
  trigger: { type: Boolean, default: false },
  colors: { type: Array, default: () => ['#6366f1', '#8b5cf6', '#10b981', '#f59e0b', '#ec4899'] },
  duration: { type: Number, default: 3000 },
  origin: { type: Object, default: () => ({ x: 0.5, y: 0.6 }) }
});

const emit = defineEmits(['done']);
const confettiCanvas = ref(null);

const fire = () => {
  const myConfetti = confetti.create(confettiCanvas.value, { resize: true, useWorker: false });

  myConfetti({
    particleCount: 120,
    spread: 80,
    origin: props.origin,
    colors: props.colors,
    zIndex: 9999,
    scalar: 1.1,
  });

  // Second burst from sides
  setTimeout(() => {
    myConfetti({ particleCount: 60, angle: 60, spread: 55, origin: { x: 0, y: 0.65 }, colors: props.colors });
    myConfetti({ particleCount: 60, angle: 120, spread: 55, origin: { x: 1, y: 0.65 }, colors: props.colors });
  }, 200);

  setTimeout(() => {
    emit('done');
  }, props.duration);
};

// Expose fire method so parent can call it
defineExpose({ fire });
</script>
