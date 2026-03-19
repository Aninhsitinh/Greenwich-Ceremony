
<template>
  <div class="min-h-screen flex flex-col bg-white dark:bg-gray-900">
    <!-- Header -->
    <header class="sticky top-0 z-50 bg-white/80 dark:bg-gray-900/80 backdrop-blur-md border-b border-gray-100 dark:border-gray-800">
      <div class="flex items-center justify-between px-6 py-4 max-w-7xl mx-auto">
        <div class="flex items-center gap-3">
          <img 
            src="@/assets/images/university-of-greenwich.jpg" 
            alt="Greenwich Vietnam" 
            class="w-10 h-10 object-contain"
          />
          <div>
            <h1 class="text-gray-900 dark:text-white text-base font-bold tracking-tight">Greenwich Vietnam</h1>
            <p class="text-xs text-gray-500 dark:text-gray-400 font-medium">Graduation Ceremony 2026</p>
          </div>
        </div>
        
        <div class="flex items-center gap-6">
          <nav class="hidden md:flex gap-6 text-sm font-medium">
            <router-link to="/about" class="text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white transition-colors">{{ $t('nav.about', 'About') }}</router-link>
            <router-link to="/programs" class="text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white transition-colors">Programs</router-link>
            <router-link to="/contact" class="text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white transition-colors">Contact</router-link>
          </nav>
          <div class="w-px h-4 bg-gray-200 dark:bg-gray-700 hidden md:block"></div>
          <router-link 
            to="/login" 
            class="text-sm font-semibold relative overflow-hidden px-4 py-2 rounded-full transition-all duration-300 group
                   bg-white/10 dark:bg-gray-800/50 backdrop-blur-md border border-gray-200/50 dark:border-gray-700/50
                   text-gray-900 dark:text-white hover:bg-white/40 dark:hover:bg-gray-700/80 hover:shadow-glow hover:-translate-y-0.5 active:scale-95"
          >
            <span class="relative z-10">{{ $t('nav.login', 'Sign In') }}</span>
          </router-link>
          <LanguageSwitcher />
        </div>
      </div>
    </header>

    <main class="flex-1">
      <!-- Hero Section -->
      <section class="relative pt-20 pb-32 px-6 overflow-hidden">
        <!-- Animated Mesh Background -->
        <div class="absolute inset-0 pointer-events-none opacity-20 dark:opacity-10 animate-mesh mesh-gradient mix-blend-multiply dark:mix-blend-overlay"></div>
        
        <div class="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-12 items-center relative z-10">
          <div class="z-10 animate-fade-in-up" style="animation-duration: 1s;">
            <span class="inline-block px-3 py-1 mb-6 text-xs font-semibold tracking-wider text-blue-600 uppercase bg-blue-50 dark:bg-blue-900/30 rounded-full shadow-sm">
              Class of 2026
            </span>
            <h2 class="text-5xl md:text-7xl font-bold text-gray-900 dark:text-white tracking-tight mb-6 leading-tight">
              Celebrate Your <br/>
              <span class="text-transparent bg-clip-text bg-gradient-to-r from-blue-600 via-purple-500 to-pink-500 animate-gradient">Journey</span>
            </h2>
            <p class="text-lg text-gray-600 dark:text-gray-400 mb-8 max-w-lg leading-relaxed">
              Join us in honoring your hard work and achievements. A new chapter begins here at the Greenwich Vietnam Graduation Ceremony.
            </p>
            <div class="flex flex-wrap gap-4">
              <router-link 
                to="/programs" 
                class="px-8 py-3 font-semibold rounded-full transition-all duration-300 text-center relative group overflow-hidden
                       bg-gradient-to-r from-blue-600 via-purple-500 to-pink-500 text-white
                       hover:shadow-glow-strong transform hover:-translate-y-1 active:scale-95 animate-gradient"
              >
                <div class="absolute inset-0 bg-white/20 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                <span class="relative z-10">View Programs</span>
              </router-link>
            </div>
          </div>
          <div class="relative z-0 bounce-in">
             <!-- Circular Blob Background -->
            <div class="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[120%] h-[120%] max-w-[600px] max-h-[600px] bg-gradient-to-tr from-blue-200 to-purple-200 dark:from-blue-900/40 dark:to-purple-900/40 rounded-full blur-3xl opacity-60 animate-pulse"></div>
            <img 
              src="@/assets/images/Picture8.png" 
              alt="Graduation Moment" 
              class="relative rounded-2xl shadow-2xl transform rotate-3 hover:rotate-0 transition-all duration-700 w-full object-cover aspect-[4/3] float"
            />
          </div>
        </div>
      </section>

      <!-- About School Section -->
      <section class="py-24 bg-gray-50 dark:bg-gray-800/50 relative overflow-hidden" ref="aboutSectionRef">
        <!-- Floating decorative elements -->
        <div class="absolute top-10 left-10 w-20 h-20 bg-blue-500/10 rounded-full blur-xl animate-pulse"></div>
        <div class="absolute bottom-10 right-10 w-32 h-32 bg-purple-500/10 rounded-full blur-2xl animate-pulse" style="animation-delay: 1s;"></div>

        <div class="max-w-7xl mx-auto px-6 relative z-10 transition-all duration-1000 ease-out" :class="hasAnimatedStats ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-10'">
          <div class="grid grid-cols-1 md:grid-cols-2 gap-16 items-center">
             <div class="grid grid-cols-2 gap-4 group">
               <img src="@/assets/images/Picture3.png" class="rounded-2xl shadow-lg w-full h-64 object-cover transform translate-y-8 group-hover:translate-y-6 transition-transform duration-500" alt="Campus Life" />
               <img src="@/assets/images/Picture8.png" class="rounded-2xl shadow-lg w-full h-64 object-cover transform group-hover:-translate-y-2 transition-transform duration-500" alt="Student Activities" />
             </div>
             <div>
               <h3 class="text-sm font-bold tracking-widest text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-purple-600 uppercase mb-3">About Us</h3>
               <h2 class="text-3xl md:text-4xl font-bold text-gray-900 dark:text-white mb-6">Greenwich Vietnam</h2>
               <div class="space-y-4 text-gray-600 dark:text-gray-400 leading-relaxed">
                 <p>
                   Formed through a strategic alliance between the University of Greenwich (UK) and FPT University, Greenwich Vietnam has established itself as a premier destination for international education since 2009.
                 </p>
                 <p>
                   We provide a global learning environment where students access the same rigorous curriculum as their peers in the United Kingdom. Our commitment to excellence empowers graduates to thrive in a competitive global landscape.
                 </p>
               </div>
               
               <div class="mt-8 grid grid-cols-2 gap-6 p-6 glass-card border-none bg-white/50 dark:bg-gray-800/50">
                 <div class="text-center">
                   <span class="block text-4xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-purple-600">{{ yearsCount }}+</span>
                   <span class="text-sm font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wide mt-1 block">Years of Excellence</span>
                 </div>
                 <div class="text-center border-l border-gray-200 dark:border-gray-700">
                   <span class="block text-4xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-purple-600 to-pink-600">{{ displayAlumniCount }}</span>
                   <span class="text-sm font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wide mt-1 block">Alumni Network</span>
                 </div>
               </div>
             </div>
          </div>
        </div>
      </section>

      <!-- Activities & News Section -->
      <section class="py-24 px-6">
        <div class="max-w-7xl mx-auto">
          <div class="text-center mb-16">
            <h2 class="text-3xl md:text-4xl font-bold text-gray-900 dark:text-white mb-4">Latest Activities</h2>
            <p class="text-gray-600 dark:text-gray-400 max-w-2xl mx-auto">
              Stay updated with the latest events, student stories, and academic highlights from our vibrant community.
            </p>
          </div>

          <!-- Carousel Container -->
          <div class="relative group mt-8">
            <!-- Left Button -->
            <button 
                @click="scrollLeft"
                class="absolute left-0 top-1/2 -translate-y-1/2 -translate-x-1/2 md:-translate-x-6 z-10 w-12 h-12 flex items-center justify-center rounded-full shadow-lg border border-gray-100 dark:border-gray-700 opacity-0 group-hover:opacity-100 hidden md:flex overflow-hidden group/btn hover-scale press-feedback transition-all duration-300
                       bg-white/70 dark:bg-gray-800/70 backdrop-blur-md hover:bg-gradient-to-br hover:from-white hover:to-blue-50 dark:hover:from-gray-800 dark:hover:to-blue-900/40 hover:border-blue-200 dark:hover:border-blue-800"
            >
                <span class="material-symbols-outlined text-gray-700 dark:text-gray-300 group-hover/btn:text-transparent group-hover/btn:bg-clip-text group-hover/btn:bg-gradient-to-r group-hover/btn:from-blue-600 group-hover/btn:to-purple-600 transition-all">chevron_left</span>
            </button>

            <!-- Right Button -->
            <button 
                @click="scrollRight"
                class="absolute right-0 top-1/2 -translate-y-1/2 translate-x-1/2 md:translate-x-6 z-10 w-12 h-12 flex items-center justify-center rounded-full shadow-lg border border-gray-100 dark:border-gray-700 opacity-0 group-hover:opacity-100 hidden md:flex overflow-hidden group/btn hover-scale press-feedback transition-all duration-300
                       bg-white/70 dark:bg-gray-800/70 backdrop-blur-md hover:bg-gradient-to-br hover:from-white hover:to-blue-50 dark:hover:from-gray-800 dark:hover:to-blue-900/40 hover:border-blue-200 dark:hover:border-blue-800"
            >
                <span class="material-symbols-outlined text-gray-700 dark:text-gray-300 group-hover/btn:text-transparent group-hover/btn:bg-clip-text group-hover/btn:bg-gradient-to-r group-hover/btn:from-blue-600 group-hover/btn:to-purple-600 transition-all">chevron_right</span>
            </button>

            <!-- Scroll Area -->
            <div 
                ref="carouselRef"
                class="flex gap-8 overflow-x-auto snap-x snap-mandatory scrollbar-hide pb-8 px-4"
                style="scroll-behavior: smooth;"
            >
                <div v-if="loading" class="flex justify-center w-full py-12">
                    <div class="spinner spinner-primary"></div>
                </div>

                <template v-else-if="posts.length > 0">
                    <router-link 
                    v-for="post in posts" 
                    :key="post.id"
                    :to="`/posts/${post.id}`"
                    class="min-w-[300px] md:min-w-[400px] snap-center group/card glass-card rounded-2xl overflow-hidden hover-lift flex flex-col h-full border border-white/20 dark:border-white/5"
                    >
                    <div class="h-60 overflow-hidden relative">
                        <img 
                        :src="post.coverImage || '@/assets/images/Picture4-1.png'" 
                        :alt="post.title"
                        class="w-full h-full object-cover transform group-hover/card:scale-110 transition-transform duration-700"
                        @error="$event.target.src = 'https://via.placeholder.com/400x300?text=News'"
                        />
                        <div class="absolute inset-0 bg-gradient-to-t from-gray-900/60 to-transparent opacity-60 group-hover/card:opacity-40 transition-opacity"></div>
                        <div class="absolute top-4 left-4">
                            <span class="text-xs font-bold text-white bg-blue-600/80 backdrop-blur-md px-3 py-1 rounded-full shadow-sm">News</span>
                        </div>
                    </div>
                    <div class="p-6 flex-1 flex flex-col bg-white/60 dark:bg-gray-900/60 backdrop-blur-sm">
                        <div class="flex items-center justify-between mb-3">
                            <span class="text-xs font-medium text-gray-500 dark:text-gray-400 flex items-center gap-1">
                                <span class="material-symbols-outlined text-[14px]">calendar_today</span>
                                {{ formatDate(post.createdAt) }}
                            </span>
                        </div>
                        <h3 class="text-xl font-bold text-gray-900 dark:text-white mb-3 line-clamp-2 group-hover/card:text-blue-600 dark:group-hover/card:text-blue-400 transition-colors">
                            {{ post.title }}
                        </h3>
                        <p class="text-gray-600 dark:text-gray-400 text-sm line-clamp-3 mb-6 flex-1 leading-relaxed">
                            {{ post.summary }}
                        </p>
                        <!-- Read More Link -->
                        <div class="text-sm font-semibold text-blue-600 dark:text-blue-400 flex items-center gap-2 group-hover/card:gap-3 transition-all mt-auto uppercase tracking-wide">
                            Read More <span class="material-symbols-outlined text-sm">arrow_forward</span>
                        </div>
                    </div>
                    </router-link>
                </template>
            
                <!-- Fallback if no posts -->
                <template v-else>
                    <div class="w-full flex flex-col items-center justify-center py-16 px-4 text-center">
                        <div class="w-20 h-20 mb-6 rounded-full bg-blue-50 dark:bg-gray-800 flex items-center justify-center">
                            <span class="material-symbols-outlined text-4xl text-blue-300 dark:text-gray-600">article</span>
                        </div>
                        <h3 class="text-xl font-bold text-gray-900 dark:text-white mb-2">No Recent Activities</h3>
                        <p class="text-gray-500 dark:text-gray-400 max-w-md">
                            Check back later for updates on upcoming events, workshops, and important ceremonies.
                        </p>
                    </div>
                </template>
            </div>
          </div>
        </div>
      </section>
    </main>

    <!-- Footer -->
    <footer class="bg-gray-50 dark:bg-gray-800 border-t border-gray-200 dark:border-gray-700 py-12">
      <div class="max-w-7xl mx-auto px-6">
        <div class="grid grid-cols-1 md:grid-cols-4 gap-8 mb-8">
           <div>
             <h4 class="font-bold text-gray-900 dark:text-white mb-4">Greenwich Vietnam</h4>
             <p class="text-sm text-gray-600 dark:text-gray-400 mb-4">
               20 Cộng Hòa, Phường Bảy Hiền, Thành Phố Hồ Chí Minh
             </p>
             <div class="rounded-lg overflow-hidden border border-gray-200 dark:border-gray-700 shadow-sm h-48">
                <iframe 
                  src="https://maps.google.com/maps?q=%C4%90%E1%BA%A1i%20H%E1%BB%8Dc%20Greenwich%20Vi%E1%BB%87t%20Nam%2020%20Cong%20Hoa&t=&z=15&ie=UTF8&iwloc=&output=embed" 
                  width="100%" 
                  height="100%" 
                  style="border:0;" 
                  allowfullscreen="" 
                  loading="lazy" 
                  referrerpolicy="no-referrer-when-downgrade">
                </iframe>
             </div>
           </div>
           <div>
             <h4 class="font-bold text-gray-900 dark:text-white mb-4">Quick Links</h4>
             <ul class="space-y-2 text-sm text-gray-600 dark:text-gray-400">
               <li><router-link to="/about" class="hover:text-blue-600">About Us</router-link></li>
               <li><router-link to="/programs" class="hover:text-blue-600">Programs</router-link></li>
               <li><router-link to="/contact" class="hover:text-blue-600">Contact</router-link></li>
             </ul>
           </div>
           <div>
             <h4 class="font-bold text-gray-900 dark:text-white mb-4">Support</h4>
             <ul class="space-y-2 text-sm text-gray-600 dark:text-gray-400">
               <li><router-link to="/faq" class="hover:text-blue-600">FAQ</router-link></li>
               <li><router-link to="/privacy" class="hover:text-blue-600">Privacy Policy</router-link></li>
               <li><router-link to="/terms" class="hover:text-blue-600">Terms of Service</router-link></li>
             </ul>
           </div>
           <div>
             <h4 class="font-bold text-gray-900 dark:text-white mb-4">Follow Us</h4>
             <div class="flex gap-4">
               <a href="https://www.facebook.com/GreenwichVietnam/" target="_blank" rel="noopener noreferrer" class="block transition-transform transform hover:scale-110">
                 <img src="@/assets/images/facebook.png" alt="Facebook" class="w-8 h-8 object-contain" />
               </a>
               <a href="https://www.youtube.com/%C4%91%E1%BA%A1ih%E1%BB%8Dcgreenwichvi%E1%BB%87tnam" target="_blank" rel="noopener noreferrer" class="block transition-transform transform hover:scale-110">
                 <img src="@/assets/images/youtube.png" alt="Youtube" class="w-8 h-8 object-contain" />
               </a>
               <a href="https://www.tiktok.com/@greenwichvietnam" target="_blank" rel="noopener noreferrer" class="block transition-transform transform hover:scale-110">
                 <img src="@/assets/images/tik-tok.png" alt="Tiktok" class="w-8 h-8 object-contain" />
               </a>
               <a href="https://www.instagram.com/universityofgreenwichvn/" target="_blank" rel="noopener noreferrer" class="block transition-transform transform hover:scale-110">
                 <img src="@/assets/images/instagram.png" alt="Instagram" class="w-8 h-8 object-contain" />
               </a>
             </div>
           </div>
        </div>
        <div class="border-t border-gray-200 dark:border-gray-700 pt-8 text-center">
          <p class="text-sm text-gray-500 dark:text-gray-400">
            © 2026 FPT Greenwich Vietnam. All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  </div>
</template>

<script setup>
import { ref, onMounted, computed } from 'vue';
import { useIntersectionObserver } from '@vueuse/core';
import api from '@/services/api';
import LanguageSwitcher from '@/components/LanguageSwitcher.vue';

const carouselRef = ref(null);
const posts = ref([]);
const loading = ref(false);

const aboutSectionRef = ref(null);
const yearsCount = ref(0);
const alumniCount = ref(0);
const hasAnimatedStats = ref(false);

const displayAlumniCount = computed(() => {
    if (alumniCount.value === 0) return '0';
    if (alumniCount.value >= 20000) return '20k+';
    return (alumniCount.value / 1000).toFixed(1) + 'k';
});

const animateValue = (refVar, start, end, duration) => {
    let startTimestamp = null;
    const step = (timestamp) => {
        if (!startTimestamp) startTimestamp = timestamp;
        const progress = Math.min((timestamp - startTimestamp) / duration, 1);
        refVar.value = Math.floor(progress * (end - start) + start);
        if (progress < 1) {
            window.requestAnimationFrame(step);
        } else {
            refVar.value = end;
        }
    };
    window.requestAnimationFrame(step);
};

useIntersectionObserver(
  aboutSectionRef,
  ([{ isIntersecting }]) => {
    if (isIntersecting && !hasAnimatedStats.value) {
      hasAnimatedStats.value = true;
      animateValue(yearsCount, 0, 15, 2000);
      animateValue(alumniCount, 0, 20000, 2500);
    }
  },
  { threshold: 0.3 }
);

const scrollLeft = () => {
    if (carouselRef.value) {
        carouselRef.value.scrollBy({ left: -420, behavior: 'smooth' });
    }
};

const scrollRight = () => {
    if (carouselRef.value) {
        carouselRef.value.scrollBy({ left: 420, behavior: 'smooth' });
    }
};

const formatDate = (dateString) => {
    // Return formatted date or relative time
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
};

const fetchPosts = async () => {
  try {
    loading.value = true;
    const response = await api.get('/posts');
    if (response.data.success) {
      // Get all posts or at least 6 for carousel effect
      posts.value = response.data.data.posts;
    }
  } catch (error) {
    console.error('Failed to fetch posts:', error);
  } finally {
    loading.value = false;
  }
};

onMounted(() => {
  fetchPosts();
});
</script>

<style scoped>
@keyframes fade-in-up {
    from {
        opacity: 0;
        transform: translateY(20px);
    }
    to {
        opacity: 1;
        transform: translateY(0);
    }
}
.animate-fade-in-up {
    animation: fade-in-up 0.8s ease-out forwards;
}
.animate-gradient {
    background-size: 200% auto;
    animation: gradient-shift 3s ease infinite;
}
</style>
