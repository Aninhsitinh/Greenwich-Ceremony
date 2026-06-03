<template>
  <footer class="bg-white dark:bg-gray-900 text-gray-900 dark:text-white transition-colors duration-500 border-t border-gray-100 dark:border-transparent">
    <div class="max-w-7xl mx-auto px-6 pt-16 pb-10">
      <div class="grid grid-cols-1 md:grid-cols-4 gap-10 mb-12">
        <!-- Brand -->
        <div>
          <div class="flex items-center gap-3 mb-5">
            <img src="@/assets/images/Logo Greenwich Light.webp" alt="Logo" class="w-9 h-9 object-contain rounded-lg dark:hidden" />
            <img src="@/assets/images/logo Greenwich Dark.webp" alt="Logo" class="w-9 h-9 object-contain rounded-lg hidden dark:block" />
            <span class="font-bold text-gray-900 dark:text-white">Greenwich Vietnam</span>
          </div>
          <p class="text-sm text-gray-600 dark:text-gray-400 leading-relaxed mb-6">{{ $t('footer.address') }}</p>
          <div class="flex gap-3">
            <a v-for="s in socials" :key="s.href" :href="s.href" target="_blank" rel="noopener"
              class="w-9 h-9 rounded-xl bg-gray-100 dark:bg-white/10 hover:bg-gray-200 dark:hover:bg-white/20 flex items-center justify-center transition-all duration-200 hover:scale-110">
              <img :src="s.img" :alt="s.alt" class="w-4 h-4 object-contain" />
            </a>
          </div>
        </div>
        <!-- Quick Links -->
        <div>
          <h4 class="font-bold text-gray-900 dark:text-white mb-5 text-sm uppercase tracking-widest">{{ $t('footer.quick_links') }}</h4>
          <ul class="space-y-2.5">
            <li v-for="l in navLinks" :key="l.to">
              <router-link :to="l.to" class="text-sm text-gray-600 dark:text-gray-400 hover:text-primary dark:hover:text-white transition-colors">{{ l.label }}</router-link>
            </li>
          </ul>
        </div>
        <!-- Support -->
        <div>
          <h4 class="font-bold text-gray-900 dark:text-white mb-5 text-sm uppercase tracking-widest">{{ $t('footer.support') }}</h4>
          <ul class="space-y-2.5">
            <li><router-link to="/faq" class="text-sm text-gray-600 dark:text-gray-400 hover:text-primary dark:hover:text-white transition-colors">{{ $t('footer.faq') }}</router-link></li>
            <li><router-link to="/privacy" class="text-sm text-gray-600 dark:text-gray-400 hover:text-primary dark:hover:text-white transition-colors">{{ $t('footer.privacy') }}</router-link></li>
            <li><router-link to="/terms" class="text-sm text-gray-600 dark:text-gray-400 hover:text-primary dark:hover:text-white transition-colors">{{ $t('footer.terms') }}</router-link></li>
          </ul>
        </div>
        <!-- Map -->
        <div>
          <h4 class="font-bold text-gray-900 dark:text-white mb-5 text-sm uppercase tracking-widest">{{ $t('footer.location') }}</h4>
          <div class="rounded-2xl overflow-hidden border border-gray-200 dark:border-white/10 h-40 shadow-sm dark:shadow-none">
            <iframe src="https://maps.google.com/maps?q=%C4%90%E1%BA%A1i%20H%E1%BB%8Dc%20Greenwich%20Vi%E1%BB%87t%20Nam%2020%20Cong%20Hoa&t=&z=15&ie=UTF8&iwloc=&output=embed"
              width="100%" height="100%" style="border:0;" allowfullscreen="" loading="lazy" referrerpolicy="no-referrer-when-downgrade"></iframe>
          </div>
        </div>
      </div>
      <div class="border-t border-gray-200 dark:border-white/10 pt-8 flex flex-col items-center text-center gap-2">
        <p class="text-sm text-gray-500">{{ $t('footer.rights') }}</p>
      </div>
    </div>
  </footer>
</template>

<script setup>
import fbImg from '@/assets/images/facebook.webp';
import ytImg from '@/assets/images/youtube.webp';
import ttImg from '@/assets/images/tik-tok.webp';
import igImg from '@/assets/images/instagram.webp';

defineProps({
  navLinks: { type: Array, required: true }
});

const socials = [
  { href: 'https://www.facebook.com/GreenwichVietnam/', img: fbImg, alt: 'Facebook' },
  { href: 'https://www.youtube.com/channel/UCGreenwichVN', img: ytImg, alt: 'YouTube' },
  { href: 'https://www.tiktok.com/@greenwichvietnam', img: ttImg, alt: 'TikTok' },
  { href: 'https://www.instagram.com/universityofgreenwichvn/', img: igImg, alt: 'Instagram' },
];
</script>
