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
          <h1 class="text-4xl md:text-5xl font-bold text-gray-900 dark:text-white mb-4">{{ $t('programs_page.title') }}</h1>
          <p class="text-lg text-gray-600 dark:text-gray-400">{{ $t('programs_page.subtitle') }}</p>
        </div>

        <!-- Programs List -->
        <div class="space-y-12">
          <!-- 1. Công nghệ thông tin -->
          <div>
            <div class="flex items-center gap-3 mb-6">
              <div class="w-12 h-12 bg-gray-900 dark:bg-white rounded-lg flex items-center justify-center">
                <span class="material-symbols-outlined text-2xl text-white dark:text-gray-900">computer</span>
              </div>
              <h2 class="text-2xl font-bold text-gray-900 dark:text-white">{{ $t('programs_page.it_title') }}</h2>
            </div>
            <div class="grid grid-cols-1 md:grid-cols-2 gap-4 pl-0 md:pl-15">
              <div class="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg p-5">
                <h3 class="text-base font-semibold text-gray-900 dark:text-white mb-1">{{ $t('programs_page.it_major') }}</h3>
                <p class="text-sm text-gray-500 dark:text-gray-400">BSc (Hons) Information Technology</p>
              </div>
              <div class="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg p-5">
                <h3 class="text-base font-semibold text-gray-900 dark:text-white mb-1">{{ $t('programs_page.it_ai') }}</h3>
                <p class="text-sm text-gray-500 dark:text-gray-400">BSc (Hons) Artificial Intelligence</p>
                <span class="inline-block mt-2 text-xs text-gray-600 dark:text-gray-400 bg-gray-100 dark:bg-gray-700 px-2 py-1 rounded">{{ $t('programs_page.specialization') }}</span>
              </div>
            </div>
          </div>

          <!-- 2. Thiết kế Đồ họa và Kỹ thuật Số -->
          <div>
            <div class="flex items-center gap-3 mb-6">
              <div class="w-12 h-12 bg-gray-900 dark:bg-white rounded-lg flex items-center justify-center">
                <span class="material-symbols-outlined text-2xl text-white dark:text-gray-900">palette</span>
              </div>
              <h2 class="text-2xl font-bold text-gray-900 dark:text-white">{{ $t('programs_page.design_title') }}</h2>
            </div>
            <div class="grid grid-cols-1 md:grid-cols-2 gap-4 pl-0 md:pl-15">
              <div class="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg p-5">
                <h3 class="text-base font-semibold text-gray-900 dark:text-white mb-1">{{ $t('programs_page.design_major') }}</h3>
                <p class="text-sm text-gray-500 dark:text-gray-400">BA (Hons) Graphic Design & Digital Arts</p>
              </div>
              <div class="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg p-5">
                <h3 class="text-base font-semibold text-gray-900 dark:text-white mb-1">{{ $t('programs_page.design_multimedia') }}</h3>
                <p class="text-sm text-gray-500 dark:text-gray-400">BA (Hons) Multimedia Communications</p>
              </div>
            </div>
          </div>

          <!-- 3. Quản trị Kinh Doanh -->
          <div>
            <div class="flex items-center gap-3 mb-6">
              <div class="w-12 h-12 bg-gray-900 dark:bg-white rounded-lg flex items-center justify-center">
                <span class="material-symbols-outlined text-2xl text-white dark:text-gray-900">business_center</span>
              </div>
              <h2 class="text-2xl font-bold text-gray-900 dark:text-white">{{ $t('programs_page.biz_title') }}</h2>
            </div>
            <div class="grid grid-cols-1 md:grid-cols-2 gap-4 pl-0 md:pl-15">
              <div class="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg p-5">
                <h3 class="text-base font-semibold text-gray-900 dark:text-white mb-1">{{ $t('programs_page.biz_major') }}</h3>
                <p class="text-sm text-gray-500 dark:text-gray-400">BA (Hons) Business Management</p>
              </div>
              <div class="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg p-5">
                <h3 class="text-base font-semibold text-gray-900 dark:text-white mb-1">{{ $t('programs_page.biz_marketing') }}</h3>
                <p class="text-sm text-gray-500 dark:text-gray-400">BA (Hons) Marketing Management</p>
                <span class="inline-block mt-2 text-xs text-gray-600 dark:text-gray-400 bg-gray-100 dark:bg-gray-700 px-2 py-1 rounded">{{ $t('programs_page.specialization') }}</span>
              </div>
              <div class="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg p-5">
                <h3 class="text-base font-semibold text-gray-900 dark:text-white mb-1">{{ $t('programs_page.biz_logistics') }}</h3>
                <p class="text-sm text-gray-500 dark:text-gray-400">BA (Hons) Logistics & Supply Chain Management</p>
                <span class="inline-block mt-2 text-xs text-gray-600 dark:text-gray-400 bg-gray-100 dark:bg-gray-700 px-2 py-1 rounded">{{ $t('programs_page.specialization') }}</span>
              </div>
              <div class="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg p-5">
                <h3 class="text-base font-semibold text-gray-900 dark:text-white mb-1">{{ $t('programs_page.biz_international') }}</h3>
                <p class="text-sm text-gray-500 dark:text-gray-400">BA (Hons) International Business</p>
                <span class="inline-block mt-2 text-xs text-gray-600 dark:text-gray-400 bg-gray-100 dark:bg-gray-700 px-2 py-1 rounded">{{ $t('programs_page.specialization') }}</span>
              </div>
              <div class="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg p-5">
                <h3 class="text-base font-semibold text-gray-900 dark:text-white mb-1">{{ $t('programs_page.biz_event') }}</h3>
                <p class="text-sm text-gray-500 dark:text-gray-400">BA (Hons) Event Management</p>
                <span class="inline-block mt-2 text-xs text-gray-600 dark:text-gray-400 bg-gray-100 dark:bg-gray-700 px-2 py-1 rounded">{{ $t('programs_page.specialization') }}</span>
              </div>
              <div class="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg p-5">
                <h3 class="text-base font-semibold text-gray-900 dark:text-white mb-1">{{ $t('programs_page.biz_communications') }}</h3>
                <p class="text-sm text-gray-500 dark:text-gray-400">BA (Hons) Communications Management</p>
                <span class="inline-block mt-2 text-xs text-gray-600 dark:text-gray-400 bg-gray-100 dark:bg-gray-700 px-2 py-1 rounded">{{ $t('programs_page.specialization') }}</span>
              </div>
            </div>
          </div>
        </div>

        <!-- Features -->
        <div class="bg-gray-50 dark:bg-gray-800 rounded-lg p-8 mt-12">
          <h2 class="text-2xl font-semibold text-gray-900 dark:text-white mb-6">{{ $t('programs_page.why_title') }}</h2>
          <div class="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div>
              <h4 class="font-semibold text-gray-900 dark:text-white mb-2">{{ $t('programs_page.why_uk_title') }}</h4>
              <p class="text-sm text-gray-600 dark:text-gray-400">
                {{ $t('programs_page.why_uk_desc') }}
              </p>
            </div>
            <div>
              <h4 class="font-semibold text-gray-900 dark:text-white mb-2">{{ $t('programs_page.why_industry_title') }}</h4>
              <p class="text-sm text-gray-600 dark:text-gray-400">
                {{ $t('programs_page.why_industry_desc') }}
              </p>
            </div>
            <div>
              <h4 class="font-semibold text-gray-900 dark:text-white mb-2">{{ $t('programs_page.why_global_title') }}</h4>
              <p class="text-sm text-gray-600 dark:text-gray-400">
                {{ $t('programs_page.why_global_desc') }}
              </p>
            </div>
          </div>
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
