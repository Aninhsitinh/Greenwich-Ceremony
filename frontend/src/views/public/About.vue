<template>
  <div class="min-h-screen flex flex-col bg-white dark:bg-gray-900">
    <!-- Header -->
    <header class="sticky top-0 z-50 bg-white dark:bg-gray-900 border-b border-gray-200 dark:border-gray-800">
      <div class="flex items-center justify-between px-6 py-4 max-w-7xl mx-auto">
        <router-link to="/" class="flex items-center gap-3">
          <img 
            src="@/assets/images/Logo Greenwich Light.webp" 
            alt="Greenwich Vietnam" 
            class="w-10 h-10 object-contain dark:hidden"
          />
          <img 
            src="@/assets/images/logo Greenwich Dark.webp" 
            alt="Greenwich Vietnam" 
            class="w-10 h-10 object-contain hidden dark:block"
          />
          <div>
            <h2 class="text-gray-900 dark:text-white text-base font-semibold">{{ $t('landing.header.title') }}</h2>
            <p class="text-xs text-gray-500 dark:text-gray-400">{{ $t('landing.header.subtitle') }}</p>
          </div>
        </router-link>
        <div class="flex items-center gap-4">
          <ThemeSwitcher />
          <LanguageSwitcher />
          <router-link to="/" class="text-sm text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white">
            {{ $t('landing.header.back_to_home') }}
          </router-link>
        </div>
      </div>
    </header>

    <!-- Main Content -->
    <main class="flex-1">
      <div class="max-w-4xl mx-auto px-6 py-16">
        <!-- Page Title -->
        <div class="mb-12">
          <h1 class="text-4xl md:text-5xl font-bold text-gray-900 dark:text-white mb-4">{{ $t('about_page.title') }}</h1>
          <p class="text-lg text-gray-600 dark:text-gray-400">{{ $t('about_page.subtitle') }}</p>
        </div>

        <!-- Content Sections -->
        <div class="space-y-12">
          <!-- Greenwich Vietnam -->
          <section>
            <h2 class="text-2xl font-semibold text-gray-900 dark:text-white mb-4">{{ $t('about_page.section1_title') }}</h2>
            <div class="prose dark:prose-invert max-w-none">
              <p class="text-gray-600 dark:text-gray-400 leading-relaxed mb-4">
                {{ $t('about_page.section1_desc1') }}
              </p>
              <p class="text-gray-600 dark:text-gray-400 leading-relaxed">
                {{ $t('about_page.section1_desc2') }}
              </p>
            </div>
          </section>

          <!-- Our Mission -->
          <section>
            <h2 class="text-2xl font-semibold text-gray-900 dark:text-white mb-4">{{ $t('about_page.section2_title') }}</h2>
            <p class="text-gray-600 dark:text-gray-400 leading-relaxed">
              {{ $t('about_page.section2_desc') }}
            </p>
          </section>

          <!-- Graduation Portal -->
          <section>
            <h2 class="text-2xl font-semibold text-gray-900 dark:text-white mb-4">{{ $t('about_page.section3_title') }}</h2>
            <p class="text-gray-600 dark:text-gray-400 leading-relaxed mb-6">
              {{ $t('about_page.section3_desc') }}
            </p>
            <ul class="space-y-3">
              <li class="flex items-start gap-3">
                <span class="material-symbols-outlined text-gray-400 mt-0.5">check_circle</span>
                <span class="text-gray-600 dark:text-gray-400">{{ $t('about_page.section3_list1') }}</span>
              </li>
              <li class="flex items-start gap-3">
                <span class="material-symbols-outlined text-gray-400 mt-0.5">check_circle</span>
                <span class="text-gray-600 dark:text-gray-400">{{ $t('about_page.section3_list2') }}</span>
              </li>
              <li class="flex items-start gap-3">
                <span class="material-symbols-outlined text-gray-400 mt-0.5">check_circle</span>
                <span class="text-gray-600 dark:text-gray-400">{{ $t('about_page.section3_list3') }}</span>
              </li>
              <li class="flex items-start gap-3">
                <span class="material-symbols-outlined text-gray-400 mt-0.5">check_circle</span>
                <span class="text-gray-600 dark:text-gray-400">{{ $t('about_page.section3_list4') }}</span>
              </li>
            </ul>
          </section>

          <!-- Statistics -->
          <section class="bg-gray-50 dark:bg-gray-800 rounded-lg p-8">
            <h2 class="text-2xl font-semibold text-gray-900 dark:text-white mb-6">{{ $t('about_page.stats_title') }}</h2>
            <div class="grid grid-cols-1 md:grid-cols-3 gap-8">
              <div class="text-center">
                <p class="text-4xl font-bold text-gray-900 dark:text-white mb-2">1,500+</p>
                <p class="text-sm text-gray-600 dark:text-gray-400">{{ $t('about_page.stats_graduates') }}</p>
              </div>
              <div class="text-center">
                <p class="text-4xl font-bold text-gray-900 dark:text-white mb-2">98%</p>
                <p class="text-sm text-gray-600 dark:text-gray-400">{{ $t('about_page.stats_employment') }}</p>
              </div>
              <div class="text-center">
                <p class="text-4xl font-bold text-gray-900 dark:text-white mb-2">100%</p>
                <p class="text-sm text-gray-600 dark:text-gray-400">{{ $t('about_page.stats_digital') }}</p>
              </div>
            </div>
          </section>

          <!-- Partnership -->
          <section>
            <h2 class="text-2xl font-semibold text-gray-900 dark:text-white mb-4">{{ $t('about_page.partnership_title') }}</h2>
            <p class="text-gray-600 dark:text-gray-400 leading-relaxed mb-6">
              {{ $t('about_page.partnership_desc') }}
            </p>
            <div class="flex flex-wrap items-center gap-8">
              <img 
                src="@/assets/images/FPT_Education_logo.svg.webp" 
                alt="FPT Education" 
                class="h-12 object-contain p-2 rounded-lg bg-white dark:bg-black"
              />
              <img 
                src="@/assets/images/Logo Greenwich Light.webp" 
                alt="University of Greenwich" 
                class="h-12 object-contain p-2 rounded-lg bg-white dark:bg-black dark:hidden"
              />
              <img 
                src="@/assets/images/logo Greenwich Dark.webp" 
                alt="University of Greenwich" 
                class="h-12 object-contain p-2 rounded-lg bg-white dark:bg-black hidden dark:block"
              />
            </div>
          </section>
        </div>
      </div>
    </main>

    <!-- Footer -->
    <footer class="bg-gray-50 dark:bg-gray-800 border-t border-gray-200 dark:border-gray-700 py-8">
      <div class="max-w-7xl mx-auto px-6 text-center">
        <p class="text-sm text-gray-600 dark:text-gray-400">
          {{ $t('footer.rights') }}
        </p>
      </div>
    </footer>
  </div>
</template>

<script setup>
import LanguageSwitcher from '@/components/common/LanguageSwitcher.vue';
import ThemeSwitcher from '@/components/common/ThemeSwitcher.vue';
</script>
