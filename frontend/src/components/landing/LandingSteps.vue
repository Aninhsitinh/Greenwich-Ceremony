<template>
  <section class="py-24 px-6 bg-gray-50 dark:bg-gray-900">
    <div class="max-w-7xl mx-auto">
      <div class="text-center mb-16">
        <span class="text-xs font-bold tracking-widest text-[#003087] dark:text-blue-400 uppercase">How It Works</span>
        <h2 class="text-3xl md:text-4xl font-black text-gray-900 dark:text-white mt-3 mb-4">Simple. Fast. Elegant.</h2>
        <p class="text-gray-500 dark:text-gray-400 max-w-xl mx-auto">Everything for a flawless graduation experience in just 4 steps.</p>
      </div>

      <div class="grid grid-cols-1 md:grid-cols-4 gap-6 relative">
        <!-- Dashed connector line (desktop only) -->
        <div class="absolute top-10 left-[12.5%] right-[12.5%] h-px border-t-2 border-dashed border-gray-200 dark:border-gray-700 hidden md:block" style="z-index:0;"></div>

        <div v-for="(step, i) in steps" :key="i"
          ref="cardRefs"
          @mousemove="handleMouseMove($event, i)"
          @mouseleave="handleMouseLeave(i)"
          :style="cardStyles[i]"
          class="relative bg-white dark:bg-gray-800 rounded-3xl p-7 border border-gray-100 dark:border-gray-700 hover:border-indigo-200 dark:hover:border-indigo-700 hover:shadow-2xl transition-all duration-200 z-10 text-center group will-change-transform">
          <!-- Step number bubble -->
          <div class="w-14 h-14 rounded-2xl mx-auto mb-5 flex items-center justify-center text-white font-black text-xl shadow-lg animate-aura"
            :style="`background: ${step.gradient}`">
            <span class="material-symbols-outlined text-2xl">{{ step.icon }}</span>
          </div>
          <h3 class="font-bold text-gray-900 dark:text-white mb-2 text-base">{{ step.title }}</h3>
          <p class="text-sm text-gray-500 dark:text-gray-400 leading-relaxed">{{ step.desc }}</p>
        </div>
      </div>
    </div>
  </section>
</template>

<script setup>
import { ref, reactive } from 'vue';

const cardRefs = ref([]);
const cardStyles = reactive(Array(4).fill(null).map(() => ({
  transform: 'perspective(1000px) rotateX(0deg) rotateY(0deg)',
  transition: 'transform 0.5s ease, box-shadow 0.5s ease'
})));

const handleMouseMove = (e, index) => {
  const card = cardRefs.value[index];
  if (!card) return;
  
  const rect = card.getBoundingClientRect();
  const x = e.clientX - rect.left; 
  const y = e.clientY - rect.top;  
  
  const midX = rect.width / 2;
  const midY = rect.height / 2;
  
  const maxRot = 12; // Maximum degrees of rotation
  
  const rotX = -((y - midY) / midY) * maxRot;
  const rotY = ((x - midX) / midX) * maxRot;
  
  cardStyles[index] = {
    transform: `perspective(1000px) rotateX(${rotX.toFixed(2)}deg) rotateY(${rotY.toFixed(2)}deg) scale3d(1.02, 1.02, 1.02)`,
    transition: 'transform 0.1s ease, box-shadow 0.1s ease',
    boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.15)'
  };
};

const handleMouseLeave = (index) => {
  cardStyles[index] = {
    transform: 'perspective(1000px) rotateX(0deg) rotateY(0deg) scale3d(1, 1, 1)',
    transition: 'transform 0.5s ease, box-shadow 0.5s ease',
    boxShadow: 'none'
  };
};

const steps = [
  {
    icon: 'account_circle',
    title: 'Sign In',
    desc: 'Log in with your Google account to access the ceremony registration portal.',
    gradient: 'linear-gradient(135deg, #6366f1, #8b5cf6)',
  },
  {
    icon: 'edit_document',
    title: 'Register',
    desc: 'Complete your graduation form: gown size, photo package, and extras.',
    gradient: 'linear-gradient(135deg, #ec4899, #f43f5e)',
  },
  {
    icon: 'qr_code_2',
    title: 'Pay via QR',
    desc: 'Scan our TPBank QR code, transfer the fee, and upload your receipt.',
    gradient: 'linear-gradient(135deg, #06b6d4, #3b82f6)',
  },
  {
    icon: 'confirmation_number',
    title: 'Attend & Celebrate',
    desc: 'Receive your digital ticket and enjoy your unforgettable ceremony.',
    gradient: 'linear-gradient(135deg, #10b981, #34d399)',
  },
];
</script>
