<template>
  <ResponsiveLayout
    :navigation="navigation"
    :bottom-navigation="bottomNavigation"
    :page-title="$t('student.help_title')"
  >
    <div class="w-full max-w-4xl mx-auto px-4 py-6">
      
      <!-- Search Bar -->
      <div class="relative mb-8">
        <span class="absolute left-4 top-1/2 -translate-y-1/2 material-symbols-outlined text-gray-400">search</span>
        <input 
          v-model="searchQuery"
          type="text" 
          :placeholder="$t('student.help_view.search_placeholder')"
          class="w-full h-12 pl-12 pr-4 bg-white dark:bg-black border border-gray-100 dark:border-white/10 rounded-lg focus:ring-2 focus:ring-black dark:focus:ring-white focus:border-transparent outline-none transition-all dark:text-white shadow-sm"
        />
      </div>

      <!-- Quick Help Cards -->
      <div class="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
        <button 
          v-for="quick in quickHelp" 
          :key="quick.id"
          @click="scrollToSection(quick.section)"
          class="p-4 bg-white dark:bg-black border border-gray-100 dark:border-white/10 rounded-lg text-center hover:bg-gray-50 dark:hover:bg-white/5 transition-colors group shadow-sm"
        >
          <div class="w-10 h-10 mx-auto mb-3 rounded-full bg-gray-50 dark:bg-white/5 flex items-center justify-center group-hover:bg-gray-100 dark:group-hover:bg-white/10 transition-colors">
            <span class="material-symbols-outlined text-black dark:text-white">{{ quick.icon }}</span>
          </div>
          <p class="font-semibold text-black dark:text-white text-sm">{{ quick.label }}</p>
        </button>
      </div>

      <!-- FAQ Section -->
      <div id="faq" class="bg-white dark:bg-black rounded-lg border border-gray-100 dark:border-white/10 overflow-hidden mb-6 shadow-sm">
        <div class="p-6 border-b border-gray-50 dark:border-white/10">
           <h2 class="text-xl font-bold text-black dark:text-white flex items-center gap-2">
             <span class="material-symbols-outlined text-gray-500">help</span>
             {{ $t('student.help_view.faq_title') }}
           </h2>
        </div>
        
        <div class="divide-y divide-gray-50 dark:divide-white/10">
          <div 
            v-for="(faq, index) in filteredFaqs" 
            :key="index"
            class="group"
          >
            <button 
              @click="toggleFaq(index)"
              class="w-full flex items-center justify-between p-4 text-left hover:bg-gray-50 dark:hover:bg-white/5 transition-colors"
            >
              <span class="font-medium text-black dark:text-white pr-4">{{ faq.question }}</span>
              <span :class="['material-symbols-outlined text-gray-400 transition-transform', expandedFaq === index && 'rotate-180']">
                expand_more
              </span>
            </button>
            <div v-show="expandedFaq === index" class="px-4 pb-4">
              <p class="text-gray-600 dark:text-gray-400 text-sm leading-relaxed">{{ faq.answer }}</p>
            </div>
          </div>
        </div>
      </div>

      <div class="grid md:grid-cols-2 gap-6">
        <!-- Contact Support -->
        <div id="contact" class="bg-white dark:bg-black rounded-lg border border-gray-100 dark:border-white/10 overflow-hidden h-fit shadow-sm">
          <div class="p-6 border-b border-gray-50 dark:border-white/10">
             <h2 class="text-xl font-bold text-black dark:text-white flex items-center gap-2">
               <span class="material-symbols-outlined text-gray-500">support_agent</span>
               {{ $t('student.help_view.contact_support') }}
             </h2>
          </div>
          
          <div class="p-6 space-y-4">
            <a href="mailto:greenwichvietnamgraduation@gmail.com" class="flex items-center gap-4 p-4 rounded-lg bg-gray-50 dark:bg-white/5 border border-gray-100 dark:border-white/10 hover:border-black dark:hover:border-white transition-colors group">
              <div class="w-10 h-10 rounded-full bg-white dark:bg-black border border-gray-100 dark:border-white/10 flex items-center justify-center shadow-sm">
                <span class="material-symbols-outlined text-black dark:text-white">mail</span>
              </div>
              <div>
                <p class="font-bold text-black dark:text-white text-sm">{{ $t('student.help_view.email_support') }}</p>
                <p class="text-xs text-blue-600 dark:text-blue-400">greenwichvietnamgraduation@gmail.com</p>
              </div>
            </a>
            
            <div class="flex items-center gap-4 p-4 rounded-lg bg-gray-50 dark:bg-white/5 border border-gray-100 dark:border-white/10 hover:border-black dark:hover:border-white transition-colors group">
              <div class="w-10 h-10 rounded-full bg-white dark:bg-black border border-gray-100 dark:border-white/10 flex items-center justify-center shadow-sm">
                <span class="material-symbols-outlined text-black dark:text-white">phone</span>
              </div>
              <div class="flex-1">
                <p class="font-bold text-black dark:text-white text-sm mb-1">{{ $t('student.help_view.hotline_phone') }}</p>
                <div class="flex flex-col gap-1">
                   <p class="text-xs text-green-600 dark:text-green-400">
                     Hotline: <span class="font-semibold">{{ currentCampusInfo.hotline }}</span>
                   </p>
                   <p class="text-xs text-green-600 dark:text-green-400">
                     Điện thoại: <a :href="'tel:' + currentCampusInfo.telClean" class="hover:underline font-semibold">{{ currentCampusInfo.tel }}</a>
                   </p>
                </div>
              </div>
            </div>
            
            <div class="pt-4 border-t border-gray-50 dark:border-white/10">
               <p class="text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">{{ $t('student.help_view.office_hours') }}</p>
               <p class="text-sm text-gray-600 dark:text-gray-400">{{ $t('student.help_view.mon_fri') }}</p>
               <p class="text-sm text-gray-600 dark:text-gray-400">{{ $t('student.help_view.sat') }}</p>
            </div>
          </div>
        </div>

        <!-- Venue Information -->
        <div id="venue" class="bg-white dark:bg-black rounded-lg border border-gray-100 dark:border-white/10 overflow-hidden h-fit shadow-sm">
          <div class="p-6 border-b border-gray-50 dark:border-white/10">
             <h2 class="text-xl font-bold text-black dark:text-white flex items-center gap-2">
               <span class="material-symbols-outlined text-gray-500">location_on</span>
               {{ $t('student.help_view.venue_info') }} ({{ currentCampusInfo.name }})
             </h2>
          </div>
          
          <div class="bg-gray-50 dark:bg-white/5 h-48 relative">
              <iframe 
                :src="currentCampusInfo.mapUrl"
                width="100%" 
                height="100%" 
                style="border:0;" 
                allowfullscreen="" 
                loading="lazy"
              ></iframe>
          </div>
          
          <div class="p-6">
            <h3 class="font-bold text-black dark:text-white mb-2">{{ currentCampusInfo.name }}</h3>
            <p class="text-sm text-gray-600 dark:text-gray-400 mb-4">{{ currentCampusInfo.address }}</p>
            
            <div class="flex gap-2 text-xs text-gray-500">
               <span class="px-2 py-1 rounded bg-gray-50 dark:bg-white/5 border border-gray-100 dark:border-white/10">{{ $t('student.help_view.gates_open') }}</span>
               <span class="px-2 py-1 rounded bg-gray-50 dark:bg-white/5 border border-gray-100 dark:border-white/10">{{ $t('student.help_view.parking_available') }}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  </ResponsiveLayout>
</template>

<script setup>
import { ref, computed } from 'vue';
import { useI18n } from 'vue-i18n';
import { useAuthStore } from '@/stores/auth';
import ResponsiveLayout from '@/components/common/ResponsiveLayout.vue';

const { t } = useI18n();
const authStore = useAuthStore();
const campusCode = computed(() => authStore.user?.campus || 'HCM');

const CAMPUS_INFO = {
  HCM: {
    name: 'Greenwich Việt Nam - Cơ sở Hồ Chí Minh',
    address: '590 Cách Mạng Tháng Tám, Phường 11, Quận 3, TP.HCM',
    hotline: '0933.108.554 - 0971.294.545',
    tel: '028.7300.2266',
    telClean: '02873002266',
    mapUrl: 'https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3919.324!2d106.664!3d10.786!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x31752ed23c3453dd%3A0x6b4b455b8ef93098!2zNTkwIEPDoWNoIE3huqFuZyBUaMOhbmcgVMOhbSwgUGjGsOG7nW5nIDExLCBRdeG6rW4gMywgSOG7kyBDaMOtIE1pbmgsIFZpZXRuYW0!5e0!3m2!1sen!2s!4v1600000000000!5m2!1sen!2s'
  },
  HN: {
    name: 'Greenwich Việt Nam - Cơ sở Hà Nội',
    address: 'Tòa nhà FPT, Số 2 Tôn Thất Thuyết, Dịch Vọng Hậu, Cầu Giấy, Hà Nội',
    hotline: '0981.558.080 - 0971.294.545',
    tel: '024.7300.2266',
    telClean: '02473002266',
    mapUrl: 'https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3724.1!2d105.78!3d21.03!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3135ab4b9!2zMiBUw7RuIFRo4bqldCBUaHV54bq_dCwgROG7i2NoIFbhu41uZyBI4bqtdSwgQ-G6p3UgR2nhuqV5LCBIw6AgTuG7mWksIFZpZXRuYW0!5e0!3m2!1sen!2s!4v1600000000000!5m2!1sen!2s'
  },
  DN: {
    name: 'Greenwich Việt Nam - Cơ sở Đà Nẵng',
    address: '658 Ngô Quyền, Phường An Hải Bắc, Quận Sơn Trà, TP. Đà Nẵng',
    hotline: '0934.892.688 - 0971.294.545',
    tel: '0236.730.2266',
    telClean: '02367302266',
    mapUrl: 'https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3833.8!2d108.23!3d16.07!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x314217!2zNjU4IE5nw7QgUXV54buBbiwgQW4gSOG6o2kgQuG6r2MsIFPGoW4gVHLDoCwgxJDDoCBO4bq1bmcsIFZpZXRuYW0!5e0!3m2!1sen!2s!4v1600000000000!5m2!1sen!2s'
  },
  CT: {
    name: 'Greenwich Việt Nam - Cơ sở Cần Thơ',
    address: 'Số 160 đường 30/4, Phường An Phú, Quận Ninh Kiều, TP. Cần Thơ',
    hotline: '0968.670.804 - 0971.294.545',
    tel: '0292.730.2266',
    telClean: '02927302266',
    mapUrl: 'https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3928.8!2d105.77!3d10.03!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x31a062!2zMTYwIMSQxrDhu5漬ZyAzMC80LCBBbiBQaMO6LCBOaW5oIEtp4buBdSwgQ-G6p24gVGjGoSwgVmlldG5hbQ!5e0!3m2!1sen!2s!4v1600000000000!5m2!1sen!2s'
  }
};

const currentCampusInfo = computed(() => CAMPUS_INFO[campusCode.value] || CAMPUS_INFO.HCM);

const searchQuery = ref('');
const expandedFaq = ref(null);

const navigation = computed(() => [
  { path: '/student/dashboard', icon: 'dashboard', label: t('student.nav_dashboard') },
  { path: '/student/profile', icon: 'person', label: t('student.nav_profile') },
  { path: '/student/ticket', icon: 'qr_code_2', label: t('student.nav_ticket') },
  { path: '/student/invitations', icon: 'mail', label: t('student.nav_invitations', 'Invitations') },
  { path: '/student/seat-booking', icon: 'event_seat', label: t('student.nav_seats') },
  { path: '/student/gown-collection', icon: 'checkroom', label: t('student.nav_gown') },
  { path: '/student/booking-confirmation', icon: 'payments', label: t('student.nav_payments') },
  { path: '/student/chat', icon: 'support_agent', label: t('student.nav_chat') }
]);

const bottomNavigation = computed(() => [
  { path: '/student/dashboard', icon: 'dashboard', label: t('student.nav_home') },
  { path: '/student/ticket', icon: 'qr_code_2', label: t('student.nav_ticket_short') },
  { path: '/student/seat-booking', icon: 'event_seat', label: t('student.nav_seats_short') },
  { path: '/student/profile', icon: 'person', label: t('student.nav_profile') }
]);

const quickHelp = computed(() => [
  { id: 1, label: t('student.help_view.quick_help_reg'), icon: 'how_to_reg', section: 'faq' },
  { id: 2, label: t('student.help_view.quick_help_pay'), icon: 'payments', section: 'faq' },
  { id: 3, label: t('student.help_view.quick_help_venue'), icon: 'location_on', section: 'venue' },
  { id: 4, label: t('student.help_view.quick_help_contact'), icon: 'support_agent', section: 'contact' },
]);

const faqs = computed(() => [
  {
    question: t('student.help_view.faq_q1'),
    answer: t('student.help_view.faq_a1')
  },
  {
    question: t('student.help_view.faq_q2'),
    answer: t('student.help_view.faq_a2')
  },
  {
    question: t('student.help_view.faq_q3'),
    answer: t('student.help_view.faq_a3')
  },
  {
    question: t('student.help_view.faq_q4'),
    answer: t('student.help_view.faq_a4')
  },
  {
    question: t('student.help_view.faq_q5'),
    answer: t('student.help_view.faq_a5')
  },
  {
    question: t('student.help_view.faq_q6'),
    answer: t('student.help_view.faq_a6')
  },
  {
    question: t('student.help_view.faq_q7'),
    answer: t('student.help_view.faq_a7')
  }
]);

const filteredFaqs = computed(() => {
  if (!searchQuery.value) return faqs.value;
  const query = searchQuery.value.toLowerCase();
  return faqs.value.filter(faq => 
    faq.question.toLowerCase().includes(query) || 
    faq.answer.toLowerCase().includes(query)
  );
});

const toggleFaq = (index) => {
  expandedFaq.value = expandedFaq.value === index ? null : index;
};

const scrollToSection = (sectionId) => {
  const element = document.getElementById(sectionId);
  if (element) {
    element.scrollIntoView({ behavior: 'smooth' });
  }
};
</script>
