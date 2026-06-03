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
          <h1 class="text-4xl md:text-5xl font-bold text-gray-900 dark:text-white mb-4">{{ $t('faq_page.title') }}</h1>
          <p class="text-lg text-gray-600 dark:text-gray-400">{{ $t('faq_page.subtitle') }}</p>
        </div>

        <!-- FAQ Accordion -->
        <div class="space-y-4">
          <div 
            v-for="(faq, index) in faqs" 
            :key="index"
            class="border border-gray-200 dark:border-gray-700 rounded-lg overflow-hidden"
          >
            <button
              @click="toggleFaq(index)"
              class="w-full px-6 py-4 flex items-center justify-between bg-white dark:bg-gray-800 hover:bg-gray-50 dark:hover:bg-gray-750 transition-colors text-left"
            >
              <span class="font-semibold text-gray-900 dark:text-white pr-4">{{ faq.question }}</span>
              <span class="material-symbols-outlined text-gray-400 flex-shrink-0 transition-transform" :class="{ 'rotate-180': openIndex === index }">
                expand_more
              </span>
            </button>
            <div 
              v-show="openIndex === index"
              class="px-6 py-4 bg-gray-50 dark:bg-gray-900 border-t border-gray-200 dark:border-gray-700"
            >
              <p class="text-gray-600 dark:text-gray-400 leading-relaxed">{{ faq.answer }}</p>
            </div>
          </div>
        </div>

        <!-- Additional Help -->
        <div class="mt-12 p-6 bg-gray-50 dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700">
          <h2 class="text-lg font-semibold text-gray-900 dark:text-white mb-2">{{ $t('faq_page.help_title') }}</h2>
          <p class="text-gray-600 dark:text-gray-400 mb-4">
            {{ $t('faq_page.help_desc') }}
          </p>
          <router-link 
            to="/contact"
            class="inline-flex items-center gap-2 px-5 py-2 bg-gray-900 dark:bg-white text-white dark:text-gray-900 font-medium rounded-lg hover:bg-gray-800 dark:hover:bg-gray-100 transition-colors"
          >
            <span class="material-symbols-outlined text-sm">mail</span>
            {{ $t('faq_page.contact_btn') }}
          </router-link>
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
import { ref, computed } from 'vue';
import { useI18n } from 'vue-i18n';
import LanguageSwitcher from '@/components/common/LanguageSwitcher.vue';
import ThemeSwitcher from '@/components/common/ThemeSwitcher.vue';

const { t } = useI18n();
const openIndex = ref(null);

const toggleFaq = (index) => {
  openIndex.value = openIndex.value === index ? null : index;
};

const faqs = computed(() => [
  {
    question: t('faq_page.q1_question'),
    answer: t('faq_page.q1_answer')
  },
  {
    question: t('faq_page.q2_question'),
    answer: t('faq_page.q2_answer')
  },
  {
    question: t('faq_page.q3_question'),
    answer: t('faq_page.q3_answer')
  },
  {
    question: t('faq_page.q4_question'),
    answer: t('faq_page.q4_answer')
  },
  {
    question: t('faq_page.q5_question'),
    answer: t('faq_page.q5_answer')
  },
  {
    question: t('faq_page.q6_question'),
    answer: t('faq_page.q6_answer')
  },
  {
    question: t('faq_page.q7_question'),
    answer: t('faq_page.q7_answer')
  },
  {
    question: t('faq_page.q8_question'),
    answer: t('faq_page.q8_answer')
  },
  {
    question: t('faq_page.q9_question'),
    answer: t('faq_page.q9_answer')
  },
  {
    question: t('faq_page.q10_question'),
    answer: t('faq_page.q10_answer')
  }
]);
</script>
