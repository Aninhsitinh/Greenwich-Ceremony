
<template>
  <div class="min-h-screen flex flex-col bg-white dark:bg-gray-950" style="font-family: 'Montserrat', sans-serif;">

    <!-- ══════════════════ HEADER ══════════════════ -->
    <header class="sticky top-0 z-50 transition-all duration-300"
      :class="scrolled
        ? 'bg-white/95 dark:bg-gray-950/95 backdrop-blur-xl shadow-sm border-b border-gray-100 dark:border-gray-800'
        : 'bg-transparent'">
      <div class="max-w-7xl mx-auto flex items-center justify-between px-6 py-4">
        <!-- Logo -->
        <div class="flex items-center gap-3">
          <img src="@/assets/images/Logo Greenwich Light.png"
            alt="Greenwich Vietnam" class="w-10 h-10 object-contain rounded-xl dark:hidden" />
          <img src="@/assets/images/logo Greenwich Dark.png"
            alt="Greenwich Vietnam" class="w-10 h-10 object-contain rounded-xl hidden dark:block" />
          <div>
            <p class="font-bold text-gray-900 dark:text-white text-sm leading-none">{{ $t('landing.header.title') }}</p>
            <p class="text-[10px] text-[#003087] dark:text-blue-400 font-semibold tracking-widest uppercase mt-0.5">{{ $t('landing.header.subtitle') }}</p>
          </div>
        </div>
        <!-- Nav -->
        <nav class="hidden md:flex items-center gap-1">
          <router-link v-for="l in navLinks" :key="l.to" :to="l.to"
            class="px-4 py-2 text-sm font-medium text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white hover:bg-gray-100 dark:hover:bg-white/10 rounded-full transition-all">
            {{ l.label }}
          </router-link>
        </nav>
        <!-- Actions -->
        <div class="flex items-center gap-3">
          <ThemeSwitcher />
          <LanguageSwitcher />
          <router-link to="/login"
            class="px-3 py-1.5 sm:px-5 sm:py-2.5 text-xs sm:text-sm font-semibold rounded-full bg-[#003087] hover:bg-[#0052CC] text-white shadow-navy dark:shadow-indigo-900/30 hover:-translate-y-0.5 active:scale-95 transition-all duration-200">
            {{ $t('auth.sign_in') }}
          </router-link>
        </div>
      </div>
    </header>

    <main class="flex-1">

      <!-- ══════════════════ HERO ══════════════════ -->
      <section class="relative pt-20 pb-28 px-6 overflow-hidden bg-white dark:bg-gray-950">
        <!-- Soft background blobs -->
        <div class="absolute top-0 right-0 w-[600px] h-[600px] bg-indigo-100 dark:bg-indigo-950/40 rounded-full blur-[120px] opacity-60 -translate-y-1/2 translate-x-1/3 pointer-events-none"></div>
        <div class="absolute bottom-0 left-0 w-[400px] h-[400px] bg-purple-100 dark:bg-purple-950/30 rounded-full blur-[100px] opacity-50 translate-y-1/2 -translate-x-1/4 pointer-events-none"></div>

        <div class="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-12 items-center relative z-10">
          <!-- Text content -->
          <div class="animate-fade-in-up">
            <!-- Badge -->
            <span class="inline-flex items-center gap-2 px-4 py-1.5 mb-7 rounded-full bg-[#003087]/5 dark:bg-blue-500/10 border border-[#003087]/15 dark:border-blue-500/20 text-[#003087] dark:text-blue-400 text-xs font-bold uppercase tracking-wider">
              <span class="w-2 h-2 rounded-full bg-[#003087] animate-pulse"></span>
              {{ $t('landing.hero.badge') }}
            </span>

            <h2 class="text-3xl sm:text-5xl md:text-6xl font-black text-gray-900 dark:text-white leading-[1.1] mb-5 sm:mb-6 tracking-tight">
              {{ $t('landing.hero.title_prefix') }}<br />
              <span class="text-transparent bg-clip-text bg-gradient-to-r from-[#003087] via-[#0052CC] to-[#00A3E0]">
                {{ $t('landing.hero.title_span') }}
              </span>
            </h2>

            <p class="text-sm sm:text-base lg:text-lg text-gray-600 dark:text-gray-400 mb-8 sm:mb-10 max-w-lg leading-relaxed">
              {{ $t('landing.hero.subtitle') }}
            </p>

            <div class="flex flex-wrap gap-4">
              <router-link to="/login"
                class="group inline-flex items-center gap-2 px-8 py-4 rounded-2xl bg-gradient-to-r from-[#003087] to-[#0052CC] text-white font-bold text-sm shadow-lg shadow-indigo-200 dark:shadow-indigo-900/40 hover:shadow-xl hover:shadow-indigo-200 dark:hover:shadow-indigo-900/50 hover:-translate-y-1 active:scale-95 transition-all duration-300">
                {{ $t('landing.hero.register_btn') }}
                <span class="material-symbols-outlined text-lg group-hover:translate-x-1 transition-transform">arrow_forward</span>
              </router-link>
              <router-link to="/programs"
                class="inline-flex items-center gap-2 px-8 py-4 rounded-2xl border-2 border-gray-200 dark:border-gray-700 text-gray-700 dark:text-gray-300 font-semibold text-sm hover:border-[#003087]/30 dark:hover:border-blue-600 hover:text-indigo-700 dark:hover:text-indigo-400 hover:-translate-y-1 transition-all duration-300">
                {{ $t('landing.hero.programs_btn') }}
              </router-link>
            </div>

            <!-- Trust indicators -->
            <div class="grid grid-cols-3 gap-3 sm:gap-6 mt-8 sm:mt-12 pt-6 sm:pt-10 border-t border-gray-100 dark:border-gray-800">
              <div v-for="stat in heroStats" :key="stat.label" class="text-center">
                <p class="text-lg sm:text-2xl font-black text-gray-900 dark:text-white">{{ stat.value }}</p>
                <p class="text-[10px] sm:text-xs text-gray-500 dark:text-gray-500 font-medium mt-0.5 leading-tight">{{ stat.label }}</p>
              </div>
            </div>
          </div>

          <!-- Image section -->
          <div class="relative bounce-in mt-12 lg:mt-0">
            <!-- Glow -->
            <div class="absolute inset-0 bg-gradient-to-tr from-indigo-200 to-purple-200 dark:from-indigo-900/40 dark:to-purple-900/40 rounded-3xl blur-2xl opacity-50 scale-110"></div>
            <img src="@/assets/images/Picture8.png" alt="Graduation Moment"
              class="relative rounded-3xl shadow-2xl w-full object-cover aspect-[4/3] hover:scale-[1.02] transition-transform duration-700" />
            
            <!-- Floating card: Registration Open -->
            <div class="absolute -bottom-5 -left-4 sm:-left-8 flex items-center gap-3 bg-white dark:bg-gray-900 rounded-2xl px-5 py-3.5 shadow-2xl border border-gray-100 dark:border-gray-800 animate-float">
              <div class="w-10 h-10 rounded-xl bg-emerald-100 dark:bg-emerald-900/30 flex items-center justify-center text-emerald-600">
                <span class="material-symbols-outlined text-xl">how_to_reg</span>
              </div>
              <div>
                <p class="text-xs font-black text-gray-900 dark:text-white">{{ $t('landing.hero.floating_reg') }}</p>
                <p class="text-[10px] text-gray-500">{{ $t('landing.hero.floating_reg_sub') }}</p>
              </div>
            </div>

            <!-- Floating card: Alumni -->
            <div class="absolute -top-5 -right-3 sm:-right-6 flex items-center gap-3 bg-white dark:bg-gray-900 rounded-2xl px-5 py-3.5 shadow-2xl border border-gray-100 dark:border-gray-800 animate-float" style="animation-delay:0.7s">
              <div class="w-10 h-10 rounded-xl bg-indigo-100 dark:bg-indigo-900/30 flex items-center justify-center text-indigo-600">
                <span class="material-symbols-outlined text-xl">school</span>
              </div>
              <div>
                <p class="text-xs font-black text-gray-900 dark:text-white">{{ $t('landing.hero.floating_alumni') }}</p>
                <p class="text-[10px] text-gray-500">{{ $t('landing.hero.floating_alumni_sub') }}</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <!-- ══════════════════ HOW IT WORKS ══════════════════ -->
      <div class="reveal">
        <LandingSteps />
      </div>

      <!-- ══════════════════ ABOUT SECTION ══════════════════ -->
      <section class="py-24 px-6 bg-white dark:bg-gray-950 overflow-hidden" ref="aboutSectionRef">
        <div class="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-2 gap-16 items-center transition-all duration-1000 ease-out"
          :class="hasAnimatedStats ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-10'">
          <!-- Images -->
          <div class="grid grid-cols-2 gap-4 group">
            <img src="@/assets/images/Picture3.png" class="rounded-2xl shadow-lg w-full h-64 object-cover transform translate-y-8 group-hover:translate-y-6 transition-transform duration-500" alt="Campus" />
            <img src="@/assets/images/Picture8.png" class="rounded-2xl shadow-lg w-full h-64 object-cover group-hover:-translate-y-2 transition-transform duration-500" alt="Graduation" />
          </div>
          <!-- Text -->
          <div>
            <span class="text-xs font-bold tracking-widest text-[#003087] dark:text-blue-400 uppercase">{{ $t('landing.about.badge') }}</span>
            <h2 class="text-3xl md:text-4xl font-black text-gray-900 dark:text-white mt-3 mb-6">{{ $t('landing.about.title') }}</h2>
            <div class="space-y-4 text-gray-600 dark:text-gray-400 leading-relaxed text-[15px]">
              <p>{{ $t('landing.about.desc1') }}</p>
              <p>{{ $t('landing.about.desc2') }}</p>
            </div>
            <!-- Stats -->
            <div class="mt-8 grid grid-cols-2 gap-4 p-6 bg-gray-50 dark:bg-gray-900 rounded-2xl border border-gray-100 dark:border-gray-800">
              <div class="text-center">
                <span class="block text-4xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-[#003087] to-[#0052CC]">{{ yearsCount }}+</span>
                <span class="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider mt-1 block">{{ $t('landing.about.stats_years') }}</span>
              </div>
              <div class="text-center border-l border-gray-200 dark:border-gray-700">
                <span class="block text-4xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-purple-600 to-pink-500">{{ displayAlumniCount }}</span>
                <span class="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider mt-1 block">{{ $t('landing.about.stats_alumni') }}</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      <!-- ══════════════════ LATEST ACTIVITIES ══════════════════ -->
      <section class="py-24 px-6 bg-gray-50 dark:bg-gray-900 reveal">
        <div class="max-w-7xl mx-auto">
          <div class="text-center mb-14">
            <span class="text-xs font-bold tracking-widest text-[#003087] dark:text-blue-400 uppercase">{{ $t('landing.news.badge') }}</span>
            <h2 class="text-3xl md:text-4xl font-black text-gray-900 dark:text-white mt-3 mb-4">{{ $t('landing.news.title') }}</h2>
            <p class="text-gray-500 dark:text-gray-400 max-w-2xl mx-auto">{{ $t('landing.news.subtitle') }}</p>
          </div>

          <!-- Carousel -->
          <div class="relative group mt-8">
            <!-- Left Button -->
            <button @click="scrollLeft"
              class="absolute left-0 top-1/2 -translate-y-1/2 -translate-x-5 z-10 w-11 h-11 flex items-center justify-center rounded-full shadow-xl border border-gray-100 dark:border-gray-700 bg-white dark:bg-gray-800 opacity-0 group-hover:opacity-100 transition-all hover:scale-110 hover:border-indigo-300 hidden md:flex">
              <span class="material-symbols-outlined text-gray-700 dark:text-gray-300">chevron_left</span>
            </button>
            <button @click="scrollRight"
              class="absolute right-0 top-1/2 -translate-y-1/2 translate-x-5 z-10 w-11 h-11 flex items-center justify-center rounded-full shadow-xl border border-gray-100 dark:border-gray-700 bg-white dark:bg-gray-800 opacity-0 group-hover:opacity-100 transition-all hover:scale-110 hover:border-indigo-300 hidden md:flex">
              <span class="material-symbols-outlined text-gray-700 dark:text-gray-300">chevron_right</span>
            </button>

            <div ref="carouselRef" class="flex gap-6 overflow-x-auto snap-x snap-mandatory scrollbar-hide pb-4 px-2" style="scroll-behavior:smooth;">
              <!-- Loading -->
              <div v-if="loading" class="flex gap-6 w-full">
                <div v-for="n in 3" :key="n" class="min-w-[340px] bg-white dark:bg-gray-800 rounded-3xl overflow-hidden border border-gray-100 dark:border-gray-700 animate-pulse">
                   <div class="h-52 bg-gray-200 dark:bg-gray-700"></div>
                   <div class="p-6 space-y-3">
                     <div class="h-3 bg-gray-200 dark:bg-gray-700 rounded-full w-1/3"></div>
                     <div class="h-5 bg-gray-200 dark:bg-gray-700 rounded-full"></div>
                     <div class="h-4 bg-gray-200 dark:bg-gray-700 rounded-full w-4/5"></div>
                   </div>
                </div>
              </div>

              <!-- Posts -->
              <template v-else-if="posts.length > 0">
                <router-link v-for="post in posts" :key="post.id" :to="`/posts/${post.id}`"
                  class="group/card min-w-[340px] snap-center flex-shrink-0 bg-white dark:bg-gray-800 rounded-3xl overflow-hidden border border-gray-100 dark:border-gray-700 hover:border-indigo-200 dark:hover:border-indigo-600 hover:shadow-2xl hover:-translate-y-2 transition-all duration-300">
                  <div class="h-52 overflow-hidden relative">
                    <img :src="post.coverImage || 'https://via.placeholder.com/400x300'" :alt="post.title"
                      class="w-full h-full object-cover group-hover/card:scale-110 transition-transform duration-700"
                      @error="$event.target.src='https://via.placeholder.com/400x300?text=News'" />
                    <div class="absolute inset-0 bg-gradient-to-t from-black/40 to-transparent"></div>
                    <span class="absolute top-4 left-4 text-[10px] font-bold text-white bg-[#003087] px-3 py-1 rounded-full uppercase tracking-wide">{{ $t('landing.news.news_tag') }}</span>
                  </div>
                  <div class="p-6">
                    <p class="text-xs text-gray-400 mb-3 flex items-center gap-1.5">
                      <span class="material-symbols-outlined text-[13px]">calendar_today</span>
                      {{ formatDate(post.createdAt) }}
                    </p>
                    <h3 class="font-bold text-gray-900 dark:text-white mb-2 line-clamp-2 text-lg leading-tight group-hover/card:text-[#003087] dark:group-hover/card:text-blue-400 transition-colors">
                      {{ post.title }}
                    </h3>
                    <p class="text-sm text-gray-500 dark:text-gray-400 line-clamp-2 mb-5 leading-relaxed">{{ post.summary }}</p>
                    <span class="text-xs font-bold text-[#003087] dark:text-blue-400 flex items-center gap-1.5 group-hover/card:gap-2.5 transition-all uppercase tracking-wide">
                      {{ $t('landing.news.read_more') }} <span class="material-symbols-outlined text-sm">arrow_forward</span>
                    </span>
                  </div>
                </router-link>
              </template>

              <!-- Empty -->
              <template v-else>
                <div class="w-full flex flex-col items-center justify-center py-20 text-center">
                  <div class="w-20 h-20 mb-6 rounded-3xl bg-indigo-50 dark:bg-indigo-900/20 flex items-center justify-center">
                    <span class="material-symbols-outlined text-4xl text-[#003087]/30 dark:text-blue-700">article</span>
                  </div>
                  <h3 class="text-xl font-bold text-gray-900 dark:text-white mb-2">{{ $t('landing.news.empty_title') }}</h3>
                  <p class="text-gray-400 max-w-md">{{ $t('landing.news.empty_desc') }}</p>
                </div>
              </template>
            </div>
          </div>
        </div>
      </section>

    </main>

    <!-- ══════════════════ FOOTER ══════════════════ -->
    <LandingFooter :nav-links="navLinks" />

  </div>
</template>

<script setup>
import { ref, onMounted, onUnmounted, computed } from 'vue';
import { useIntersectionObserver } from '@vueuse/core';
import { useI18n } from 'vue-i18n';
import api from '@/services/api';
import LanguageSwitcher from '@/components/common/LanguageSwitcher.vue';
import ThemeSwitcher from '@/components/common/ThemeSwitcher.vue';
import LandingFooter from '@/components/landing/LandingFooter.vue';
import LandingSteps from '@/components/landing/LandingSteps.vue';

const { t } = useI18n();

// ── Nav links ──
const navLinks = computed(() => [
  { to: '/about', label: t('nav.about') },
  { to: '/programs', label: t('nav.programs') },
  { to: '/faq', label: t('nav.faq') },
  { to: '/contact', label: t('nav.contact') },
]);

// ── Hero stats ──
const heroStats = computed(() => [
  { value: '15+', label: t('landing.hero.stats.years') },
  { value: '20k+', label: t('landing.hero.stats.alumni') },
  { value: '1,200+', label: t('landing.hero.stats.class') },
]);

// ── Sticky header ──
const scrolled = ref(false);
const onScroll = () => { scrolled.value = window.scrollY > 20; };
onMounted(() => window.addEventListener('scroll', onScroll, { passive: true }));
onUnmounted(() => window.removeEventListener('scroll', onScroll));

// ── Carousel ──
const carouselRef = ref(null);
const posts = ref([]);
const loading = ref(false);
const scrollLeft = () => carouselRef.value?.scrollBy({ left: -360, behavior: 'smooth' });
const scrollRight = () => carouselRef.value?.scrollBy({ left: 360, behavior: 'smooth' });
const formatDate = (d) => new Date(d).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });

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

// ── Fetch posts ──
const fetchPosts = async () => {
  try {
    loading.value = true;
    const res = await api.get('/posts');
    if (res.data.success) posts.value = res.data.data.posts;
  } catch (e) { console.error(e); }
  finally { loading.value = false; }
};
onMounted(() => {
  fetchPosts();
  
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
@keyframes fade-in-up {
  from { opacity: 0; transform: translateY(24px); }
  to   { opacity: 1; transform: translateY(0); }
}
.animate-fade-in-up { animation: fade-in-up 0.9s ease-out forwards; }

@keyframes float {
  0%, 100% { transform: translateY(0); }
  50%       { transform: translateY(-8px); }
}
.animate-float { animation: float 4s ease-in-out infinite; }

.scrollbar-hide::-webkit-scrollbar { display: none; }
.scrollbar-hide { -ms-overflow-style: none; scrollbar-width: none; }

.reveal {
  opacity: 0;
  transform: translateY(30px);
  transition: opacity 1s cubic-bezier(0.4, 0, 0.2, 1), transform 1s cubic-bezier(0.4, 0, 0.2, 1);
  will-change: opacity, transform;
}

.reveal.revealed {
  opacity: 1;
  transform: translateY(0);
}
</style>
