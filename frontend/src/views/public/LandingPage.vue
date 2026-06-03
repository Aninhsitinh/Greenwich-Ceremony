<template>
  <div class="min-h-screen flex flex-col bg-gray-50 dark:bg-gray-950 selection:bg-blue-500/30 text-gray-900 dark:text-white overflow-x-hidden font-montserrat transition-colors duration-500">
    
    <!-- ══════════════════ AMBIENT BACKGROUND ══════════════════ -->
    <div class="fixed inset-0 z-0 pointer-events-none overflow-hidden">
      <!-- Glow orbs -->
      <div class="absolute top-[-10%] right-[-5%] w-[800px] h-[800px] bg-blue-500/10 dark:bg-blue-600/10 rounded-full blur-[120px] animate-pulse-slow"></div>
      <div class="absolute bottom-[-10%] left-[-10%] w-[600px] h-[600px] bg-indigo-500/10 dark:bg-indigo-600/10 rounded-full blur-[100px] animate-pulse-slow" style="animation-delay: 2s;"></div>
      <!-- Noise texture overlay -->
      <div class="absolute inset-0 opacity-[0.05] dark:opacity-[0.03] mix-blend-overlay" style="background-image: url('data:image/svg+xml,%3Csvg viewBox=%220 0 200 200%22 xmlns=%22http://www.w3.org/2000/svg%22%3E%3Cfilter id=%22noiseFilter%22%3E%3CfeTurbulence type=%22fractalNoise%22 baseFrequency=%220.65%22 numOctaves=%223%22 stitchTiles=%22stitch%22/%3E%3C/filter%3E%3Crect width=%22100%25%22 height=%22100%25%22 filter=%22url(%23noiseFilter)%22/%3E%3C/svg%3E');"></div>
    </div>

    <!-- ══════════════════ HEADER ══════════════════ -->
    <header class="fixed top-0 inset-x-0 z-50 transition-all duration-500"
      :class="scrolled ? 'bg-white/80 dark:bg-gray-950/80 backdrop-blur-xl border-b border-gray-200 dark:border-white/5 py-3 shadow-sm' : 'bg-transparent py-5'">
      <div class="max-w-7xl mx-auto flex items-center justify-between px-6">
        <!-- Logo -->
        <div class="flex items-center gap-4 group cursor-pointer">
          <div class="relative w-12 h-12 flex items-center justify-center bg-gray-100 dark:bg-white/5 border border-gray-200 dark:border-white/10 rounded-2xl overflow-hidden backdrop-blur-sm group-hover:border-blue-500/50 transition-colors duration-500 shadow-sm dark:shadow-none">
            <img loading="lazy" src="@/assets/images/Logo Greenwich Light.webp" alt="UoG" class="w-8 h-8 object-contain dark:hidden" />
            <img loading="lazy" src="@/assets/images/logo Greenwich Dark.webp" alt="UoG" class="w-8 h-8 object-contain hidden dark:block" />
            <div class="absolute inset-0 bg-gradient-to-tr from-blue-500/10 dark:from-blue-500/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
          </div>
          <div>
            <h1 class="text-sm font-black tracking-wide text-gray-900 dark:text-white uppercase">{{ $t('landing.header.title') }}</h1>
            <p class="text-[10px] text-[#003087] dark:text-blue-400 font-semibold tracking-[0.2em] uppercase mt-0.5">{{ $t('landing.header.subtitle') }}</p>
          </div>
        </div>
        
        <!-- Nav -->
        <nav class="hidden md:flex items-center gap-1 bg-white/50 dark:bg-white/[0.03] border border-gray-200 dark:border-white/5 rounded-full px-2 py-1 backdrop-blur-md shadow-sm dark:shadow-none">
          <router-link v-for="l in navLinks" :key="l.to" :to="l.to"
            class="px-5 py-2 text-xs font-bold text-gray-600 hover:text-gray-900 dark:text-gray-400 dark:hover:text-white rounded-full transition-all duration-300 hover:bg-gray-100 dark:hover:bg-white/10 uppercase tracking-wider">
            {{ l.label }}
          </router-link>
        </nav>
        
        <!-- Actions -->
        <div class="flex items-center gap-4">
          <ThemeSwitcher />
          <LanguageSwitcher />
          <router-link to="/login"
            class="relative group px-6 py-2.5 overflow-hidden rounded-full bg-white dark:bg-white/5 border border-gray-200 dark:border-white/10 hover:border-blue-500/50 dark:hover:border-blue-500/50 transition-all duration-300 shadow-sm dark:shadow-none">
            <div class="absolute inset-0 w-0 bg-blue-600 dark:bg-blue-600 transition-all duration-[250ms] ease-out group-hover:w-full"></div>
            <span class="relative text-xs font-bold text-gray-700 dark:text-white group-hover:text-white uppercase tracking-wider">{{ $t('auth.sign_in') }}</span>
          </router-link>
        </div>
      </div>
    </header>

    <main class="flex-1 relative z-10">

      <!-- ══════════════════ HERO SECTION ══════════════════ -->
      <section class="relative min-h-[95vh] flex items-center justify-center px-6 pt-20">
        <div class="max-w-5xl mx-auto text-center relative z-10 w-full flex flex-col items-center">
          
          <div class="animate-fade-in-up" style="animation-delay: 0.1s;">
            <span class="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-blue-50 dark:bg-blue-500/10 border border-blue-200 dark:border-blue-500/20 text-[#003087] dark:text-blue-400 text-xs font-bold uppercase tracking-[0.2em] mb-8 backdrop-blur-sm shadow-[0_0_15px_rgba(59,130,246,0.15)]">
              <span class="w-1.5 h-1.5 rounded-full bg-[#003087] dark:bg-blue-400 animate-pulse"></span>
              {{ $t('landing.hero.badge') }}
            </span>
          </div>

          <h2 class="text-5xl sm:text-7xl md:text-[5.5rem] font-black leading-[1.05] tracking-tight mb-8 animate-fade-in-up" style="animation-delay: 0.2s;">
            <span class="text-transparent bg-clip-text bg-gradient-to-b from-gray-900 to-gray-500 dark:from-white dark:to-gray-400">{{ $t('landing.hero.title_prefix') }}</span>
            <br />
            <span class="relative inline-block mt-2">
              <span class="absolute inset-0 blur-2xl opacity-40 bg-gradient-to-r from-blue-600 via-indigo-500 to-purple-600"></span>
              <span class="relative text-transparent bg-clip-text bg-gradient-to-r from-[#003087] via-[#0052CC] to-[#00A3E0] dark:from-blue-400 dark:via-indigo-300 dark:to-purple-400">
                {{ $t('landing.hero.title_span') }}
              </span>
            </span>
          </h2>

          <p class="text-base md:text-lg text-gray-600 dark:text-gray-400 max-w-2xl mx-auto mb-12 animate-fade-in-up leading-relaxed font-light" style="animation-delay: 0.3s;">
            {{ $t('landing.hero.subtitle') }}
          </p>

          <div class="flex flex-col sm:flex-row items-center gap-5 animate-fade-in-up" style="animation-delay: 0.4s;">
            <router-link to="/login"
              class="relative group flex items-center gap-3 px-8 py-4 rounded-2xl bg-gray-900 dark:bg-white text-white dark:text-gray-950 font-black text-sm transition-all duration-300 hover:scale-105 hover:shadow-[0_0_40px_rgba(0,0,0,0.1)] dark:hover:shadow-[0_0_40px_rgba(255,255,255,0.2)]">
              <span class="uppercase tracking-widest">{{ $t('landing.hero.register_btn') }}</span>
              <span class="material-symbols-outlined text-lg group-hover:translate-x-1 transition-transform">arrow_forward</span>
            </router-link>
            
            <button @click="scrollToBento"
              class="group flex items-center gap-3 px-8 py-4 rounded-2xl bg-white/50 dark:bg-white/5 border border-gray-200 dark:border-white/10 text-gray-900 dark:text-white font-bold text-sm hover:bg-gray-100 dark:hover:bg-white/10 transition-all duration-300 backdrop-blur-sm shadow-sm dark:shadow-none">
              <span class="uppercase tracking-widest">{{ $t('landing.hero.programs_btn') }}</span>
              <span class="material-symbols-outlined text-lg group-hover:translate-y-1 transition-transform">south</span>
            </button>
          </div>
        </div>

        <!-- Decorative Cinematic Elements -->
        <div class="absolute bottom-10 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2 animate-bounce opacity-50">
          <span class="text-[10px] uppercase tracking-[0.3em] font-bold text-gray-500">Scroll to Explore</span>
          <div class="w-0.5 h-12 bg-gradient-to-b from-gray-500 to-transparent"></div>
        </div>
      </section>

      <!-- ══════════════════ BENTO GRID EXPERIENCE ══════════════════ -->
      <section id="features-bento" class="py-32 px-6 relative z-10">
        <div class="max-w-7xl mx-auto">
          
          <div class="text-center mb-20 reveal">
            <h3 class="text-3xl md:text-4xl font-black text-gray-900 dark:text-white mb-4">The Ultimate Ceremony Experience</h3>
            <p class="text-gray-600 dark:text-gray-400">Streamlined process designed for your special day.</p>
          </div>

          <div class="grid grid-cols-1 md:grid-cols-3 md:grid-rows-2 gap-4 auto-rows-[250px]">
            
            <!-- Bento Item 1: Registration -->
            <div class="md:col-span-2 md:row-span-1 group reveal relative overflow-hidden rounded-[2rem] bg-white dark:bg-white/[0.02] border border-gray-200 dark:border-white/5 backdrop-blur-md transition-all duration-500 hover:border-gray-300 dark:hover:border-white/10 hover:bg-gray-50 dark:hover:bg-white/[0.04] shadow-lg dark:shadow-2xl">
              <div class="absolute inset-0 bg-gradient-to-br from-blue-600/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
              <div class="relative h-full flex flex-col justify-between p-8">
                <div class="w-12 h-12 rounded-2xl bg-white/50 dark:bg-white/10 border border-gray-200 dark:border-white/20 flex items-center justify-center text-[#003087] dark:text-blue-400 mb-4 backdrop-blur-md">
                  <span class="material-symbols-outlined text-2xl">app_registration</span>
                </div>
                <div>
                  <h4 class="text-2xl font-bold text-gray-900 dark:text-white mb-2 group-hover:text-[#003087] dark:group-hover:text-blue-400 transition-colors">Fast Registration</h4>
                  <p class="text-gray-600 dark:text-gray-400 text-sm max-w-sm">Confirm your attendance and guest count in a few simple clicks with our seamless onboarding.</p>
                </div>
              </div>
            </div>

            <!-- Bento Item 2: QR Ticket -->
            <div class="md:col-span-1 md:row-span-2 group reveal relative overflow-hidden rounded-[2rem] bg-white dark:bg-white/[0.02] border border-gray-200 dark:border-white/5 backdrop-blur-md transition-all duration-500 hover:border-gray-300 dark:hover:border-white/10 hover:bg-gray-50 dark:hover:bg-white/[0.04] shadow-lg dark:shadow-2xl" style="transition-delay: 100ms;">
              <div class="absolute inset-0 bg-gradient-to-b from-purple-600/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
              <div class="relative h-full flex flex-col items-center text-center p-8">
                <div class="flex-1 flex items-center justify-center w-full">
                  <div class="relative w-32 h-32">
                    <div class="absolute inset-0 bg-purple-500/20 blur-xl rounded-full animate-pulse-slow"></div>
                    <div class="relative w-full h-full bg-white/50 dark:bg-white/5 border border-gray-200 dark:border-white/10 rounded-3xl flex items-center justify-center backdrop-blur-md group-hover:scale-105 transition-transform duration-500">
                      <span class="material-symbols-outlined text-6xl text-purple-600 dark:text-purple-400">qr_code_scanner</span>
                    </div>
                  </div>
                </div>
                <div class="mt-6">
                  <h4 class="text-xl font-bold text-gray-900 dark:text-white mb-2">Smart QR Tickets</h4>
                  <p class="text-gray-600 dark:text-gray-400 text-sm">Secure digital passes for you and your guests. Quick scan at the entrance.</p>
                </div>
              </div>
            </div>

            <!-- Bento Item 3: Gown Collection -->
            <div class="md:col-span-1 md:row-span-1 group reveal relative overflow-hidden rounded-[2rem] bg-white dark:bg-white/[0.02] border border-gray-200 dark:border-white/5 backdrop-blur-md transition-all duration-500 hover:border-gray-300 dark:hover:border-white/10 hover:bg-gray-50 dark:hover:bg-white/[0.04] shadow-lg dark:shadow-2xl" style="transition-delay: 200ms;">
              <div class="relative h-full flex flex-col justify-between p-8">
                <div class="w-10 h-10 rounded-xl bg-white/50 dark:bg-white/10 border border-gray-200 dark:border-white/20 flex items-center justify-center text-emerald-600 dark:text-emerald-400 mb-4 backdrop-blur-md">
                  <span class="material-symbols-outlined">checkroom</span>
                </div>
                <div>
                  <h4 class="text-lg font-bold text-gray-900 dark:text-white mb-1">Gown Booking</h4>
                  <p class="text-gray-600 dark:text-gray-400 text-xs">Reserve your size and schedule pickup.</p>
                </div>
              </div>
            </div>

            <!-- Bento Item 4: Seat Mapping -->
            <div class="md:col-span-1 md:row-span-1 group reveal relative overflow-hidden rounded-[2rem] bg-white dark:bg-white/[0.02] border border-gray-200 dark:border-white/5 backdrop-blur-md transition-all duration-500 hover:border-gray-300 dark:hover:border-white/10 hover:bg-gray-50 dark:hover:bg-white/[0.04] shadow-lg dark:shadow-2xl" style="transition-delay: 300ms;">
              <div class="relative h-full flex flex-col justify-between p-8 overflow-hidden">
                <div class="absolute -right-4 -bottom-4 opacity-[0.03] dark:opacity-10 group-hover:opacity-20 transition-opacity duration-500 text-gray-900 dark:text-white">
                  <span class="material-symbols-outlined text-[120px]">event_seat</span>
                </div>
                <div class="w-10 h-10 rounded-xl bg-white/50 dark:bg-white/10 border border-gray-200 dark:border-white/20 flex items-center justify-center text-orange-600 dark:text-orange-400 mb-4 backdrop-blur-md relative z-10">
                  <span class="material-symbols-outlined">airline_seat_recline_normal</span>
                </div>
                <div class="relative z-10">
                  <h4 class="text-lg font-bold text-gray-900 dark:text-white mb-1">Seat Assignments</h4>
                  <p class="text-gray-600 dark:text-gray-400 text-xs">Find exactly where you and guests sit.</p>
                </div>
              </div>
            </div>

          </div>
        </div>
      </section>
      <!-- ══════════════════ MARKETING GALLERY (MASONRY) ══════════════════ -->
      <section id="gallery" class="py-24 px-6 relative z-10">
        <div class="max-w-7xl mx-auto">
          <div class="text-center mb-16 reveal">
            <span class="text-xs font-bold tracking-[0.2em] text-[#003087] dark:text-blue-400 uppercase">Moments of Glory</span>
            <h3 class="text-3xl md:text-5xl font-black text-gray-900 dark:text-white mt-2 mb-4">The Greenwich Experience</h3>
            <p class="text-gray-600 dark:text-gray-400 max-w-2xl mx-auto">Explore the vibrant campus life, memorable events, and the proud journey of our students.</p>
          </div>

          <div class="columns-1 sm:columns-2 lg:columns-4 gap-4 space-y-4">
            <div v-for="(img, idx) in galleryImages" :key="idx" class="break-inside-avoid reveal" :style="{ transitionDelay: `${idx * 100}ms` }">
              <div @click="openLightbox(img)" class="relative group overflow-hidden rounded-2xl md:rounded-3xl border border-gray-200 dark:border-white/10 shadow-lg dark:shadow-2xl bg-gray-100 dark:bg-white/5 cursor-pointer">
                <img loading="lazy" :src="img.src" :alt="'Greenwich Memory ' + (idx + 1)" class="w-full object-cover transition-transform duration-700 group-hover:scale-105" />
                <div class="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500 flex items-end p-6">
                  <p class="text-white font-bold text-sm lg:text-base translate-y-4 group-hover:translate-y-0 transition-transform duration-500">{{ img.caption }}</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <!-- ══════════════════ STATS ABOUT SECTION ══════════════════ -->
      <section class="py-32 px-6 border-y border-gray-200 dark:border-white/5 bg-white/50 dark:bg-white/[0.02]" ref="aboutSectionRef">
        <div class="max-w-7xl mx-auto flex flex-col lg:flex-row items-center gap-16 transition-all duration-1000 ease-out"
          :class="hasAnimatedStats ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-10'">
          
          <div class="flex-1 space-y-6">
            <span class="text-xs font-bold tracking-[0.2em] text-[#003087] dark:text-blue-400 uppercase">{{ $t('landing.about.badge') }}</span>
            <h2 class="text-4xl md:text-5xl font-black text-gray-900 dark:text-white leading-tight">
              A Legacy of <br/><span class="text-transparent bg-clip-text bg-gradient-to-r from-[#003087] to-[#0052CC] dark:from-blue-400 dark:to-purple-500">Excellence</span>
            </h2>
            <p class="text-gray-600 dark:text-gray-400 text-lg leading-relaxed max-w-lg font-light">
              {{ $t('landing.about.desc1') }}
            </p>
            <div class="flex gap-8 pt-6 border-t border-gray-200 dark:border-white/10">
              <div>
                <span class="block text-5xl font-black text-gray-900 dark:text-white mb-1">{{ yearsCount }}+</span>
                <span class="text-xs font-bold text-gray-500 uppercase tracking-widest">{{ $t('landing.about.stats_years') }}</span>
              </div>
              <div>
                <span class="block text-5xl font-black text-gray-900 dark:text-white mb-1">{{ displayAlumniCount }}</span>
                <span class="text-xs font-bold text-gray-500 uppercase tracking-widest">{{ $t('landing.about.stats_alumni') }}</span>
              </div>
            </div>
          </div>

          <div class="flex-1 relative w-full aspect-square max-w-md mx-auto">
            <div class="absolute inset-0 bg-gradient-to-tr from-indigo-200 to-purple-200 dark:from-indigo-900/40 dark:to-purple-900/40 rounded-3xl blur-2xl opacity-50 scale-110"></div>
            <img src="@/assets/images/7.webp" alt="Graduation Moment"
              class="relative rounded-3xl shadow-2xl w-full object-cover aspect-[4/3] hover:scale-[1.02] transition-transform duration-700" />
            <div class="absolute -right-8 top-1/4 w-32 h-32 bg-white/90 dark:bg-white/5 border border-gray-200 dark:border-white/10 backdrop-blur-xl rounded-2xl p-4 flex flex-col items-center justify-center animate-float shadow-lg dark:shadow-none">
              <span class="material-symbols-outlined text-4xl text-[#003087] dark:text-blue-400 mb-2">school</span>
              <span class="text-xs font-bold text-gray-900 dark:text-white text-center">Class of 2026</span>
            </div>
          </div>

        </div>
      </section>

      <!-- ══════════════════ LIGHTBOX MODAL ══════════════════ -->
      <Teleport to="body">
        <Transition name="fade">
          <div v-if="isLightboxOpen" class="fixed inset-0 z-[100] flex items-center justify-center p-4 sm:p-8 bg-black/90 backdrop-blur-xl" @click.self="closeLightbox">
            
            <!-- Close Button -->
            <button @click="closeLightbox" class="absolute top-6 right-6 w-12 h-12 flex items-center justify-center rounded-full bg-white/10 hover:bg-white/20 text-white transition-colors duration-300 z-50">
              <span class="material-symbols-outlined text-3xl">close</span>
            </button>
            
            <!-- Image Container -->
            <div class="relative max-w-7xl max-h-[90vh] flex flex-col items-center animate-scaleUp pointer-events-none">
              <img loading="lazy" :src="selectedImage?.src" :alt="selectedImage?.caption" class="max-w-full max-h-[85vh] object-contain rounded-xl shadow-2xl border border-white/10 pointer-events-auto" />
              <div class="mt-6 px-6 py-3 rounded-full bg-white/10 backdrop-blur-md border border-white/20">
                <p class="text-white font-bold text-lg tracking-wide">{{ selectedImage?.caption }}</p>
              </div>
            </div>
            
          </div>
        </Transition>
      </Teleport>

    </main>

    <!-- ══════════════════ FOOTER ══════════════════ -->
    <LandingFooter :nav-links="navLinks" class="bg-gray-100 dark:bg-gray-950 border-t border-gray-200 dark:border-white/5" />

    <!-- AI Chatbot -->
    <FloatingChat />
  </div>
</template>

<script setup>
import { ref, onMounted, onUnmounted, computed } from 'vue';
import { useIntersectionObserver } from '@vueuse/core';
import { useI18n } from 'vue-i18n';
import LanguageSwitcher from '@/components/common/LanguageSwitcher.vue';
import ThemeSwitcher from '@/components/common/ThemeSwitcher.vue';
import FloatingChat from '@/components/common/FloatingChat.vue';
import LandingFooter from '@/components/landing/LandingFooter.vue';

// Import marketing images
import img1 from '@/assets/images/1.webp';
import img2 from '@/assets/images/2.webp';
import img3 from '@/assets/images/3.webp';
import img4 from '@/assets/images/4.webp';
import img5 from '@/assets/images/5.webp';
import img6 from '@/assets/images/6.webp';
import img7 from '@/assets/images/7.webp';
import img8 from '@/assets/images/8.webp';
import img9 from '@/assets/images/9.webp';

const { t } = useI18n();

const galleryImages = [
  { src: img4, caption: 'Academic Excellence' },
  { src: img6, caption: 'Vibrant Campus Life' },
  { src: img1, caption: 'Global Opportunities' },
  { src: img2, caption: 'Student Community' },
  { src: img8, caption: 'Graduation Day' },
  { src: img9, caption: 'Grand Ceremony' },
  { src: img3, caption: 'Modern Facilities' },
  { src: img5, caption: 'Creative Events' },

];

// ── Lightbox State ──
const isLightboxOpen = ref(false);
const selectedImage = ref(null);

const openLightbox = (img) => {
  selectedImage.value = img;
  isLightboxOpen.value = true;
  document.body.style.overflow = 'hidden';
};

const closeLightbox = () => {
  isLightboxOpen.value = false;
  setTimeout(() => {
    selectedImage.value = null;
    document.body.style.overflow = '';
  }, 300); // Wait for transition
};

// ── Nav links ──
const navLinks = computed(() => [
  { to: '/about', label: t('nav.about') },
  { to: '/programs', label: t('nav.programs') },
  { to: '/faq', label: t('nav.faq') },
  { to: '/contact', label: t('nav.contact') },
]);

// ── Sticky header ──
const scrolled = ref(false);
const onScroll = () => { scrolled.value = window.scrollY > 50; };
onMounted(() => window.addEventListener('scroll', onScroll, { passive: true }));
onUnmounted(() => window.removeEventListener('scroll', onScroll));

// ── Scroll to Bento ──
const scrollToBento = () => {
  document.getElementById('features-bento')?.scrollIntoView({ behavior: 'smooth' });
};

// ── Stats animation ──
const aboutSectionRef = ref(null);
const yearsCount = ref(0);
const alumniCount = ref(0);
const hasAnimatedStats = ref(false);
const displayAlumniCount = computed(() =>
  alumniCount.value >= 20000 ? '20k+' : (alumniCount.value / 1000).toFixed(1) + 'k'
);
const animateValue = (refVar, start, end, duration) => {
  let t0 = null;
  const step = (ts) => {
    if (!t0) t0 = ts;
    const p = Math.min((ts - t0) / duration, 1);
    refVar.value = Math.floor(p * (end - start) + start);
    if (p < 1) window.requestAnimationFrame(step);
    else refVar.value = end;
  };
  window.requestAnimationFrame(step);
};
useIntersectionObserver(aboutSectionRef, ([{ isIntersecting }]) => {
  if (isIntersecting && !hasAnimatedStats.value) {
    hasAnimatedStats.value = true;
    animateValue(yearsCount, 0, 15, 1800);
    animateValue(alumniCount, 0, 20000, 2200);
  }
}, { threshold: 0.3 });

onMounted(() => {
  const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('revealed');
        revealObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.1 });

  document.querySelectorAll('.reveal').forEach(el => {
    revealObserver.observe(el);
  });
});
</script>

<style scoped>
@import url('https://fonts.googleapis.com/css2?family=Montserrat:wght@300;400;600;700;900&display=swap');

.font-montserrat {
  font-family: 'Montserrat', sans-serif;
}

@keyframes fade-in-up {
  from { opacity: 0; transform: translateY(30px); }
  to   { opacity: 1; transform: translateY(0); }
}
.animate-fade-in-up { 
  opacity: 0;
  animation: fade-in-up 1s cubic-bezier(0.16, 1, 0.3, 1) forwards; 
}

@keyframes float {
  0%, 100% { transform: translateY(0); }
  50%       { transform: translateY(-10px); }
}
.animate-float { animation: float 5s ease-in-out infinite; }

@keyframes pulse-slow {
  0%, 100% { opacity: 0.3; transform: scale(1); }
  50% { opacity: 0.6; transform: scale(1.05); }
}
.animate-pulse-slow {
  animation: pulse-slow 8s ease-in-out infinite;
}

/* Reveal Animation on Scroll */
.reveal {
  opacity: 0;
  transform: translateY(40px);
  transition: opacity 1.2s cubic-bezier(0.16, 1, 0.3, 1), transform 1.2s cubic-bezier(0.16, 1, 0.3, 1);
  will-change: opacity, transform;
}

.reveal.revealed {
  opacity: 1;
  transform: translateY(0);
}

/* Lightbox Animations */
.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.3s ease;
}

.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}

@keyframes scaleUp {
  from { transform: scale(0.95); opacity: 0; }
  to { transform: scale(1); opacity: 1; }
}

.animate-scaleUp {
  animation: scaleUp 0.4s cubic-bezier(0.16, 1, 0.3, 1) forwards;
}
</style>
