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
          <h1 class="text-4xl md:text-5xl font-bold text-gray-900 dark:text-white mb-4">{{ $t('contact_page.title') }}</h1>
          <p class="text-lg text-gray-600 dark:text-gray-400">{{ $t('contact_page.subtitle') }}</p>
        </div>

        <div class="grid md:grid-cols-2 gap-12">
          <!-- Contact Information -->
          <div>
            <h2 class="text-2xl font-semibold text-gray-900 dark:text-white mb-6">{{ $t('contact_page.info_title') }}</h2>
            
            <div class="space-y-6">
              <!-- Campuses Address List -->
              <div class="flex items-start gap-4">
                <div class="w-10 h-10 bg-gray-100 dark:bg-gray-800 rounded-lg flex items-center justify-center flex-shrink-0 mt-0.5">
                  <span class="material-symbols-outlined text-gray-600 dark:text-gray-400">location_on</span>
                </div>
                <div class="w-full">
                  <h3 class="font-semibold text-gray-900 dark:text-white mb-3">{{ $t('contact_page.address_title') }}</h3>
                  
                  <div class="space-y-3">
                    <div v-for="c in campuses" :key="c.code" class="p-3 bg-gray-50 dark:bg-gray-800/60 rounded-xl border border-gray-100 dark:border-gray-700/60">
                      <div class="flex items-center gap-2 mb-1">
                        <span class="text-[11px] font-bold px-2 py-0.5 rounded-md bg-[#003087]/10 dark:bg-blue-500/20 text-[#003087] dark:text-blue-300">{{ c.code }}</span>
                        <span class="text-xs font-semibold text-gray-900 dark:text-white">{{ c.name }}</span>
                      </div>
                      <p class="text-gray-600 dark:text-gray-400 text-xs leading-relaxed">
                        {{ c.address }}
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              <!-- Email -->
              <div class="flex items-start gap-4">
                <div class="w-10 h-10 bg-gray-100 dark:bg-gray-800 rounded-lg flex items-center justify-center flex-shrink-0">
                  <span class="material-symbols-outlined text-gray-600 dark:text-gray-400">mail</span>
                </div>
                <div>
                  <h3 class="font-semibold text-gray-900 dark:text-white mb-1">{{ $t('contact_page.email_title') }}</h3>
                  <a href="mailto:greenwichvietnamgraduation@gmail.com" class="text-gray-600 dark:text-gray-400 text-sm hover:text-gray-900 dark:hover:text-white">
                    greenwichvietnamgraduation@gmail.com
                  </a>
                </div>
              </div>

              <!-- Hotline & Phone -->
              <div class="flex items-start gap-4">
                <div class="w-10 h-10 bg-gray-100 dark:bg-gray-800 rounded-lg flex items-center justify-center flex-shrink-0">
                  <span class="material-symbols-outlined text-gray-600 dark:text-gray-400">phone</span>
                </div>
                <div>
                  <h3 class="font-semibold text-gray-900 dark:text-white mb-1">{{ $t('contact_page.phone_title') }}</h3>
                  <div class="text-gray-600 dark:text-gray-400 text-sm hover:text-gray-900 dark:hover:text-white flex flex-col gap-1">
                    <p>Hotline: <a href="tel:0933108554">0933.108.554</a> - <a href="tel:0971294545">0971.294.545</a></p>
                    <p>{{ $t('common.phone') }}: <a href="tel:02873002266">028.7300.2266</a></p>
                  </div>
                </div>
              </div>

              <!-- Office Hours -->
              <div class="flex items-start gap-4">
                <div class="w-10 h-10 bg-gray-100 dark:bg-gray-800 rounded-lg flex items-center justify-center flex-shrink-0">
                  <span class="material-symbols-outlined text-gray-600 dark:text-gray-400">schedule</span>
                </div>
                <div>
                  <h3 class="font-semibold text-gray-900 dark:text-white mb-1">{{ $t('contact_page.hours_title') }}</h3>
                  <p class="text-gray-600 dark:text-gray-400 text-sm">
                    {{ $t('contact_page.hours_weekdays') }}<br />
                    {{ $t('contact_page.hours_saturday') }}<br />
                    {{ $t('contact_page.hours_sunday') }}
                  </p>
                </div>
              </div>
            </div>
          </div>

          <!-- Contact Form -->
          <div>
            <h2 class="text-2xl font-semibold text-gray-900 dark:text-white mb-6">{{ $t('contact_page.form_title') }}</h2>
            
            <form @submit.prevent="handleSubmit" class="space-y-4">
              <!-- Name -->
              <div>
                <label for="name" class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  {{ $t('contact_page.label_name') }}
                </label>
                <input
                  type="text"
                  id="name"
                  v-model="form.name"
                  required
                  class="w-full px-4 py-2 border border-gray-300 dark:border-gray-700 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-gray-900 dark:focus:ring-white focus:border-transparent"
                  :placeholder="$t('contact_page.placeholder_name')"
                />
              </div>

              <!-- Email -->
              <div>
                <label for="email" class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  {{ $t('contact_page.label_email') }}
                </label>
                <input
                  type="email"
                  id="email"
                  v-model="form.email"
                  required
                  class="w-full px-4 py-2 border border-gray-300 dark:border-gray-700 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-gray-900 dark:focus:ring-white focus:border-transparent"
                  :placeholder="$t('contact_page.placeholder_email')"
                />
              </div>

              <!-- Subject -->
              <div>
                <label for="subject" class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  {{ $t('contact_page.label_subject') }}
                </label>
                <input
                  type="text"
                  id="subject"
                  v-model="form.subject"
                  required
                  class="w-full px-4 py-2 border border-gray-300 dark:border-gray-700 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-gray-900 dark:focus:ring-white focus:border-transparent"
                  :placeholder="$t('contact_page.placeholder_subject')"
                />
              </div>

              <!-- Message -->
              <div>
                <label for="message" class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  {{ $t('contact_page.label_message') }}
                </label>
                <textarea
                  id="message"
                  v-model="form.message"
                  required
                  rows="5"
                  class="w-full px-4 py-2 border border-gray-300 dark:border-gray-700 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-gray-900 dark:focus:ring-white focus:border-transparent resize-none"
                  :placeholder="$t('contact_page.placeholder_message')"
                ></textarea>
              </div>

              <!-- Submit Button -->
              <button
                type="submit"
                :disabled="loading"
                class="w-full px-6 py-3 bg-gray-900 dark:bg-white text-white dark:text-gray-900 font-medium rounded-lg hover:bg-gray-800 dark:hover:bg-gray-100 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {{ loading ? $t('contact_page.btn_sending') : $t('contact_page.btn_send') }}
              </button>
            </form>

            <!-- Success Message -->
            <div v-if="submitted" class="mt-4 p-4 bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-lg">
              <p class="text-sm text-green-800 dark:text-green-300">
                {{ successMessage }}
              </p>
            </div>

            <!-- Error Message -->
            <div v-if="error" class="mt-4 p-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg">
              <p class="text-sm text-red-800 dark:text-red-300">
                {{ error }}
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
import { ref, computed } from 'vue';
import { useI18n } from 'vue-i18n';
import api from '@/services/api';
import LanguageSwitcher from '@/components/common/LanguageSwitcher.vue';
import ThemeSwitcher from '@/components/common/ThemeSwitcher.vue';

const { t } = useI18n();

const campuses = computed(() => [
  {
    code: 'HN',
    name: t('contact_page.campus_hanoi_title'),
    address: t('contact_page.campus_hanoi_address')
  },
  {
    code: 'DN',
    name: t('contact_page.campus_danang_title'),
    address: t('contact_page.campus_danang_address')
  },
  {
    code: 'HCM',
    name: t('contact_page.campus_hcm_title'),
    address: t('contact_page.campus_hcm_address')
  },
  {
    code: 'CT',
    name: t('contact_page.campus_cantho_title'),
    address: t('contact_page.campus_cantho_address')
  }
]);

const form = ref({
  name: '',
  email: '',
  subject: '',
  message: ''
});

const submitted = ref(false);
const loading = ref(false);
const error = ref('');
const successMessage = ref('');

const handleSubmit = async () => {
  try {
    loading.value = true;
    error.value = '';
    submitted.value = false;

    // Make API call to send email
    const response = await api.post('/contact', {
      name: form.value.name,
      email: form.value.email,
      subject: form.value.subject,
      message: form.value.message
    });

    // Show success message
    submitted.value = true;
    successMessage.value = response.data.message || 'Thank you for your message! We\'ll get back to you soon.';

    // Reset form after 5 seconds
    setTimeout(() => {
      form.value = {
        name: '',
        email: '',
        subject: '',
        message: ''
      };
      submitted.value = false;
    }, 5000);

  } catch (err) {
    console.error('Contact form error:', err);
    error.value = err.response?.data?.message || 'Failed to send message. Please try again later or contact us directly.';
    
    // Clear error after 5 seconds
    setTimeout(() => {
      error.value = '';
    }, 5000);
  } finally {
    loading.value = false;
  }
};
</script>
