<template>
  <div class="min-h-screen bg-gray-50 dark:bg-gray-900 pb-10">
    <!-- Sticky Top Navigation -->
    <div class="sticky top-0 z-40 bg-white/70 dark:bg-gray-800/70 backdrop-blur-2xl border-b border-white/20 px-4 md:px-6 py-3 flex items-center justify-between shadow-xl">
      <div class="absolute inset-0 mesh-gradient opacity-10 -z-10"></div>

      <div class="flex items-center gap-4">
        <button @click="$router.push('/student/dashboard')" class="p-2 -ml-2 rounded-full hover:bg-gray-100 dark:hover:bg-gray-700 text-gray-600 dark:text-gray-300 transition-colors flex items-center justify-center">
           <span class="material-symbols-outlined">arrow_back</span>
        </button>
        <h1 class="text-xl font-black text-gray-900 dark:text-white">{{ $t('nav.ceremony') }}</h1>
      </div>
    </div>

    <div class="w-full max-w-3xl mx-auto px-4 py-6 space-y-6">
      
      <!-- Offline Banner -->
      <div v-if="!isOnline" class="bg-amber-100 dark:bg-amber-900/30 border border-amber-200 dark:border-amber-800 text-amber-800 dark:text-amber-300 px-4 py-3 rounded-xl flex items-center gap-3">
        <span class="material-symbols-outlined">wifi_off</span>
        <span class="font-medium text-sm">You're offline. Displaying cached ticket information.</span>
      </div>

      <!-- Loading State -->
      <div v-if="loading" class="glass-card p-12 text-center border-transparent">
        <div class="spinner spinner-primary mx-auto mb-4"></div>
        <p class="text-gray-500 dark:text-gray-400 font-medium font-lexend">Loading your ticket...</p>
      </div>

      <!-- No Ticket State -->
      <div v-else-if="!ticket" class="glass-card p-12 text-center border-transparent hover-lift">
        <div class="w-20 h-20 bg-primary/10 rounded-3xl flex items-center justify-center mx-auto mb-6 transform rotate-12">
          <span class="material-symbols-outlined text-4xl text-primary">confirmation_number</span>
        </div>
        
        <h2 class="text-2xl font-extrabold text-gray-900 dark:text-white mb-2 font-lexend">No Ticket Found</h2>
        <p class="text-gray-500 dark:text-gray-400 mb-8 max-w-md mx-auto">
          Generate your digital graduation ticket to access the ceremony.
        </p>
        
        <button 
          @click="generateTicket" 
          :disabled="generating" 
          class="btn btn-primary"
        >
          <div v-if="generating" class="spinner"></div>
          <template v-else>
            <span class="material-symbols-outlined">qr_code_2</span>
            <span>Generate Ticket Now</span>
          </template>
        </button>
      </div>

      <!-- Ticket Display -->
      <div v-else class="space-y-8">
        <!-- The Premium Ticket Card (Adaptive Theme) -->
        <div ref="ticketCard" class="ticket-premium relative overflow-hidden rounded-[2.5rem] shadow-[0_20px_50px_rgba(0,0,0,0.1)] dark:shadow-[0_20px_50px_rgba(0,0,0,0.4)] transition-all duration-700 group border border-gray-100 dark:border-white/10">
          <!-- Background Layers -->
          <div class="absolute inset-0 bg-white dark:bg-[#0a0f1d] -z-20"></div>
          <div class="absolute inset-0 mesh-gradient opacity-5 dark:opacity-60 animate-mesh -z-10"></div>
          <div class="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] opacity-[0.03] dark:opacity-20 mix-blend-overlay -z-10"></div>
          
          <!-- Animated Glows (Only visible in dark mode or subtle in light) -->
          <div class="absolute -top-32 -left-32 w-80 h-80 bg-indigo-500/5 dark:bg-indigo-600/30 rounded-full blur-[120px] animate-pulse"></div>
          <div class="absolute -bottom-32 -right-32 w-80 h-80 bg-purple-500/5 dark:bg-purple-600/30 rounded-full blur-[120px] animate-pulse" style="animation-delay: 1.5s"></div>

          <!-- Glass Container -->
          <div class="relative z-10 backdrop-blur-sm p-1">
            <div class="rounded-[2.4rem] overflow-hidden">
              <!-- Top Section (Branding) -->
              <div class="p-8 pb-4 flex items-start justify-between relative">
                <div>
                  <div class="inline-flex items-center gap-2 px-3 py-1 bg-indigo-500/10 dark:bg-indigo-500/20 border border-indigo-500/20 dark:border-indigo-500/30 rounded-full mb-4">
                    <span class="w-2 h-2 bg-indigo-500 dark:bg-indigo-400 rounded-full animate-pulse"></span>
                    <span class="text-[10px] font-black uppercase tracking-[0.2em] text-indigo-600 dark:text-indigo-300">Official Entry Pass</span>
                  </div>
                  <h2 class="text-4xl font-black text-gray-900 dark:text-white tracking-tighter italic drop-shadow-sm dark:drop-shadow-lg">GREENWICH</h2>
                  <p class="text-indigo-600/60 dark:text-indigo-400/80 text-[10px] font-black uppercase tracking-[0.4em] mt-2">Graduation Ceremony {{ ceremonyYear }}</p>
                </div>
                <div class="w-20 h-20 bg-white p-3 rounded-[2rem] shadow-xl dark:shadow-2xl rotate-3 group-hover:rotate-0 transition-all duration-500 transform hover:scale-110 border border-gray-100 dark:border-white/10">
                  <img src="@/assets/images/Icon-Truong-Dai-hoc-Greenwich-Viet-Nam.webp" alt="Logo" class="w-full h-full object-contain" />
                </div>
              </div>

              <!-- Main Content (QR + Info) -->
              <div class="p-8 pt-4 flex flex-col md:flex-row items-center gap-12">
                <!-- QR Part -->
                <div class="flex-shrink-0 text-center space-y-4">
                  <div class="qr-premium-wrapper p-5 bg-white dark:bg-black rounded-[2.5rem] shadow-xl dark:shadow-[0_0_40px_rgba(0,0,0,0.5)] relative group/qr flex items-center justify-center border border-gray-50 dark:border-white/10">
                    <div ref="qrCodeContainer" class="w-[200px] h-[200px] flex items-center justify-center overflow-hidden rounded-xl bg-white dark:bg-black"></div>
                    <div class="absolute inset-0 bg-indigo-500/5 opacity-0 group-hover/qr:opacity-100 transition-opacity rounded-[2.5rem] pointer-events-none"></div>
                  </div>
                  <div class="space-y-1">
                    <p class="font-mono text-[10px] font-black text-gray-400 dark:text-indigo-400/60 tracking-[0.4em] uppercase">{{ ticket.ticketNumber }}</p>
                    <div class="h-0.5 w-12 bg-gradient-to-r from-transparent via-indigo-500/20 dark:via-indigo-500/30 to-transparent mx-auto"></div>
                  </div>
                </div>

                <!-- Info Part -->
                <div class="flex-1 w-full space-y-8">
                  <!-- Name & ID -->
                  <div class="space-y-5">
                    <div>
                      <p class="text-[10px] text-gray-400 dark:text-white/40 font-black uppercase tracking-widest mb-2">Graduand</p>
                      <h3 class="text-3xl font-black text-gray-900 dark:text-white tracking-tight leading-tight">{{ user?.fullName || 'N/A' }}</h3>
                      <div class="flex items-center gap-2 mt-2">
                         <span class="px-2 py-0.5 bg-gray-100 dark:bg-white/10 rounded text-[10px] font-black text-indigo-600 dark:text-indigo-300 tracking-widest border border-gray-200 dark:border-white/10 uppercase">{{ user?.studentId || 'N/A' }}</span>
                      </div>
                    </div>
                    
                    <div class="grid grid-cols-2 gap-6 pt-6 border-t border-gray-100 dark:border-white/10">
                      <div>
                        <p class="text-[10px] text-gray-400 dark:text-white/40 font-black uppercase tracking-widest mb-1.5">Date</p>
                        <p class="font-black text-gray-900 dark:text-white text-lg">{{ formattedDate }}</p>
                      </div>
                      <div>
                        <p class="text-[10px] text-gray-400 dark:text-white/40 font-black uppercase tracking-widest mb-1.5">Entry Time</p>
                        <p class="font-black text-gray-900 dark:text-white text-lg">{{ formattedTime }}</p>
                      </div>
                    </div>
                  </div>

                  <!-- Seating Details (Glass Capsule) -->
                  <div class="p-5 rounded-2xl bg-gray-50/50 dark:bg-white/5 border border-gray-100 dark:border-white/10 backdrop-blur-xl shadow-sm dark:shadow-inner group/seat transition-all hover:bg-gray-100 dark:hover:bg-white/10">
                    <p class="text-[10px] text-indigo-600 dark:text-indigo-400 font-black uppercase tracking-widest mb-3 flex items-center gap-2">
                      <span class="material-symbols-outlined text-sm animate-bounce">event_seat</span>
                      Seating Assignment
                    </p>
                    <p class="text-gray-900 dark:text-white font-black text-base tracking-wide">{{ seatList }}</p>
                  </div>
                </div>
              </div>

              <!-- Footer (Safety Features) -->
              <div class="bg-gray-50/80 dark:bg-black/20 border-t border-gray-100 dark:border-white/10 p-6 flex flex-wrap items-center justify-between gap-6">
                <div class="flex items-center gap-4">
                  <div class="w-12 h-12 rounded-2xl bg-white dark:bg-white/5 flex items-center justify-center border border-gray-200 dark:border-white/10 shadow-sm dark:shadow-lg group-hover:border-indigo-500/50 transition-colors">
                    <span class="material-symbols-outlined text-2xl" :class="ticket.isScanned ? 'text-emerald-500' : 'text-indigo-500 dark:text-indigo-400'">
                      {{ ticket.isScanned ? 'check_circle' : 'verified_user' }}
                    </span>
                  </div>
                  <div>
                    <p class="text-[10px] text-gray-400 dark:text-white/40 font-black uppercase tracking-widest mb-0.5">Validation Status</p>
                    <p class="font-black text-xs uppercase tracking-wider" :class="ticket.isScanned ? 'text-emerald-600 dark:text-emerald-400' : 'text-gray-900 dark:text-white'">
                      {{ ticket.isScanned ? 'Used • Completed' : 'Active • Priority Entry' }}
                    </p>
                  </div>
                </div>
                
                <div class="flex-1 min-w-[100px] max-w-[200px]">
                   <div class="h-1.5 w-full bg-gray-200 dark:bg-white/5 rounded-full overflow-hidden border border-gray-100 dark:border-white/5">
                      <div class="h-full bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 animate-shimmer" style="width: 100%; background-size: 200% 100%"></div>
                   </div>
                </div>
                
                <div class="text-right">
                   <p class="text-[9px] text-gray-400 dark:text-white/30 font-black uppercase tracking-[0.2em]">Security Key</p>
                   <p class="text-[11px] font-mono font-black text-indigo-600 dark:text-indigo-400 tracking-tighter">{{ ticket.id.slice(-16).toUpperCase() }}</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- 🌿 Digital Invitation Shortcut -->
        <div class="glass-card p-6 border-transparent bg-gradient-to-br from-emerald-500/5 to-teal-500/5 hover-lift">
          <div class="flex flex-col sm:flex-row items-center justify-between gap-6">
            <div class="flex items-center gap-5">
              <div class="w-14 h-14 rounded-2xl bg-emerald-500/10 flex items-center justify-center shrink-0 border border-emerald-500/20">
                <span class="text-3xl">✉️</span>
              </div>
              <div>
                <h3 class="font-black text-gray-900 dark:text-white text-lg tracking-tight">Send Digital Invitations</h3>
                <p class="text-sm text-gray-500 dark:text-gray-400 font-medium">Invite family members with maps & RSVP</p>
              </div>
            </div>
            <router-link to="/student/invitations"
              class="w-full sm:w-auto px-6 py-3 bg-gray-900 dark:bg-white text-white dark:text-gray-900 rounded-2xl text-sm font-black transition-all shadow-xl active:scale-95 flex items-center justify-center gap-2">
              Manage Guests
              <span class="material-symbols-outlined text-sm">arrow_forward</span>
            </router-link>
          </div>
        </div>

        <!-- Action Buttons -->
        <div class="grid grid-cols-2 gap-4">
          <button 
            @click="deleteTicket"
            class="py-4 rounded-2xl border-2 border-red-100 dark:border-red-900/30 text-red-600 font-black text-sm hover:bg-red-50 dark:hover:bg-red-900/10 transition-all flex items-center justify-center gap-2 active:scale-95"
          >
            <span class="material-symbols-outlined text-lg">cancel</span>
            Cancel Ticket
          </button>
          
          <button 
            @click="downloadTicket" 
            class="py-4 rounded-2xl bg-indigo-600 hover:bg-indigo-500 text-white font-black text-sm transition-all shadow-xl shadow-indigo-500/20 flex items-center justify-center gap-2 active:scale-95"
          >
            <div v-if="isDownloading" class="spinner w-4 h-4"></div>
            <template v-else>
              <span class="material-symbols-outlined text-lg">download</span>
              Download Pass
            </template>
          </button>
        </div>

        <!-- Design Studio (Collapsible) -->
        <div class="glass-card border-transparent overflow-hidden">
           <button @click="showStudio = !showStudio" class="w-full p-4 flex items-center justify-between hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors">
              <div class="flex items-center gap-3">
                 <span class="material-symbols-outlined text-indigo-500">palette</span>
                 <span class="font-black text-sm uppercase tracking-widest text-gray-700 dark:text-gray-300">Customize Your Ticket Style</span>
              </div>
              <span class="material-symbols-outlined transition-transform duration-300" :class="showStudio ? 'rotate-180' : ''">expand_more</span>
           </button>
           
           <div v-show="showStudio" class="p-6 pt-0 border-t border-gray-100 dark:border-gray-700 space-y-6">
              <div class="grid grid-cols-1 md:grid-cols-2 gap-8 pt-6">
                 <!-- Step 1: Background Art -->
                 <div class="space-y-4">
                     <div class="flex items-center justify-between">
                         <h4 class="text-xs font-black uppercase tracking-widest text-gray-400">1. Background Art</h4>
                         <button v-if="customBgImage" @click="removeBgImage" class="text-[10px] font-bold text-red-500 uppercase">Remove</button>
                     </div>
                     <button @click="$refs.bgInput.click()" class="w-full p-4 rounded-2xl border-2 border-dashed border-gray-200 dark:border-gray-700 hover:border-indigo-500 hover:bg-indigo-50/50 transition-all text-sm font-bold text-gray-500 flex flex-col items-center gap-2">
                        <span class="material-symbols-outlined text-2xl">add_photo_alternate</span>
                        {{ customBgImage ? 'Change Art' : 'Upload Background Image' }}
                     </button>
                     <input type="file" ref="bgInput" class="hidden" accept="image/*" @change="handleBgImageUpload" />
                 </div>

                 <!-- Step 2: QR Style -->
                 <div class="space-y-4">
                     <h4 class="text-xs font-black uppercase tracking-widest text-gray-400">2. QR Customization</h4>
                     <div class="grid grid-cols-2 gap-3">
                        <select v-model="qrPattern" class="w-full p-3 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-xs font-bold">
                           <option value="square">Classic Pattern</option>
                           <option value="dots">Modern Dots</option>
                           <option value="rounded">Rounded Style</option>
                           <option value="classy">Classy Flow</option>
                        </select>
                        <div class="p-2 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl flex items-center justify-between px-4">
                           <span class="text-[10px] font-black uppercase text-gray-400">Color</span>
                           <input type="color" v-model="qrColor" class="w-6 h-6 rounded-lg cursor-pointer bg-transparent border-none" />
                        </div>
                     </div>
                     <button @click="resetQrStyle" class="text-[10px] font-black uppercase tracking-widest text-gray-400 hover:text-indigo-500 transition-colors w-full text-center">Reset Design</button>
                 </div>
              </div>
           </div>
        </div>

        <!-- Notes -->
        <div class="flex gap-4 p-4 rounded-lg bg-amber-50 dark:bg-amber-900/10 border border-amber-100 dark:border-amber-800/30">
          <span class="material-symbols-outlined text-amber-600 dark:text-amber-400 flex-shrink-0">info</span>
          <div>
            <p class="text-sm font-bold text-amber-800 dark:text-amber-300 mb-1">Important Information</p>
            <ul class="text-xs text-amber-700 dark:text-amber-400 space-y-1 list-disc list-inside">
              <li>Please present this QR code at the entrance for scanning.</li>
              <li>Arrive at least 30 minutes before the ceremony starts.</li>
              <li>Keep a screenshot of this ticket in case of poor internet connection.</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted, watch } from 'vue';
import { useRouter } from 'vue-router';
import { useAuthStore } from '@/stores/auth';
import { useI18n } from 'vue-i18n';
import api from '@/services/api';
import QRCodeStyling from 'qr-code-styling';

const router = useRouter();
const authStore = useAuthStore();
const { t } = useI18n();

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

const ticket = ref(null);
const loading = ref(true);
const generating = ref(false);
const isDownloading = ref(false);
const showStudio = ref(false);
const settings = ref(null);
const myBookings = ref([]);
const isOnline = ref(navigator.onLine);
const ticketCard = ref(null);

// QR Customization State
const customQrImage = ref(localStorage.getItem('ticketCustomQrImage') || null);
const customBgImage = ref(localStorage.getItem('ticketCustomBgImage') || null);
const bgScale = ref(localStorage.getItem('ticketBgScale') || 'cover'); // 'cover' or 'contain'
const bgOpacity = ref(parseFloat(localStorage.getItem('ticketBgOpacity')) || 1.0);
const qrShape = ref(localStorage.getItem('ticketQrShape') || 'square'); // square, circle, heart, hexagon
const qrPattern = ref(localStorage.getItem('ticketQrPattern') || 'square');
const qrColor = ref(localStorage.getItem('ticketQrColor') || (document.documentElement.classList.contains('dark') ? '#ffffff' : '#000000'));
const qrBgColor = ref(localStorage.getItem('ticketQrBgColor') || (document.documentElement.classList.contains('dark') ? '#000000' : '#ffffff'));
const qrCodeContainer = ref(null);
const qrInput = ref(null);
const bgInput = ref(null);
let qrCodeHelper = null;

const user = computed(() => authStore.user);

const ceremonyYear = computed(() => {
  return settings.value?.ceremonyDate ? new Date(settings.value.ceremonyDate).getFullYear() : new Date().getFullYear();
});

const formattedDate = computed(() => {
  if (!settings.value?.ceremonyDate) return 'TBA';
  return new Date(settings.value.ceremonyDate).toLocaleDateString('en-GB', {
    day: '2-digit', 
    month: '2-digit', 
    year: 'numeric'
  });
});

const formattedTime = computed(() => {
  if (!settings.value?.ceremonyDate) return 'TBA';
  return new Date(settings.value.ceremonyDate).toLocaleTimeString('en-US', {
    hour: 'numeric',
    minute: '2-digit',
    hour12: true
  });
});

const shapeStyle = computed(() => {
  const style = {
    // Background is always white for QR readability; only transparent if custom bg image is active
    backgroundColor: customBgImage.value ? 'transparent' : '#ffffff',
  };

  // Add Clip Path for Shapes
  switch (qrShape.value) {
    case 'circle':
      style.clipPath = 'circle(50% at 50% 50%)';
      break;
    case 'heart':
      // Heart Shape using SVG Mask (Scalable & Smooth)
      const heartSvg = `url("data:image/svg+xml,%3Csvg viewBox='0 0 24 24' xmlns='http://www.w3.org/2000/svg'%3E%3Cpath d='M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z'/%3E%3C/svg%3E")`;
      
      style.maskImage = heartSvg;
      style.maskSize = 'contain';
      style.maskPosition = 'center';
      style.maskRepeat = 'no-repeat';
      
      style.webkitMaskImage = heartSvg;
      style.webkitMaskSize = 'contain';
      style.webkitMaskPosition = 'center';
      style.webkitMaskRepeat = 'no-repeat';
      
      // Clear any conflicting clip-path
      delete style.clipPath;
      break;
    case 'hexagon':
      style.clipPath = 'polygon(50% 0%, 100% 25%, 100% 75%, 50% 100%, 0% 75%, 0% 25%)';
      break;
    default:
      style.borderRadius = '12px'; // Default rounded square
  }
  return style;
});

const seatList = computed(() => {
    if (!myBookings.value.length) return ticket.value?.seatNumber || 'TBA';
    // Group and sort logic...
    const studentSeats = myBookings.value.filter(b => b.seatType === 'student').map(b => b.seatNumber).sort();
    const guestSeats = myBookings.value.filter(b => b.seatType === 'guest').map(b => b.seatNumber).sort();

    let display = [];
    if (studentSeats.length) display.push(`My Seat: ${studentSeats.join(', ')}`);
    if (guestSeats.length) display.push(`Guest Seats: ${guestSeats.join(', ')}`);
    
    if (display.length === 0) return 'TBA';
    return display.join(' | ');
});

const initQrCode = () => {
   if (!ticket.value || !qrCodeContainer.value) return;

   const qrData = JSON.stringify({
         ticketNumber: ticket.value.ticketNumber,
         userId: user.value.id,
         type: 'student'
   });

   qrCodeHelper = new QRCodeStyling({
        width: 200,
        height: 200,
        type: 'svg',
        data: qrData,
        image: customQrImage.value,
        dotsOptions: {
            color: qrColor.value,
            type: qrPattern.value
        },
        backgroundOptions: {
            color: customBgImage.value ? 'transparent' : '#ffffff',
        },
        imageOptions: {
            crossOrigin: 'anonymous',
            margin: 5,
            imageSize: 0.4
        },
        cornersSquareOptions: {
            type: qrPattern.value === 'dots' ? 'dot' : (qrPattern.value === 'rounded' ? 'extra-rounded' : 'square'),
            color: qrColor.value
        },
        cornersDotOptions: {
            type: qrPattern.value === 'dots' ? 'dot' : 'square',
             color: qrColor.value
        }
   });

   qrCodeContainer.value.innerHTML = '';
   qrCodeHelper.append(qrCodeContainer.value);
};

const updateQrCode = () => {
    if (!qrCodeHelper) return;
    qrCodeHelper.update({
        image: customQrImage.value,
        dotsOptions: {
            color: qrColor.value,
            type: qrPattern.value
        },
        backgroundOptions: {
            color: customBgImage.value ? 'transparent' : '#ffffff',
        },
        cornersSquareOptions: {
             type: qrPattern.value === 'dots' ? 'dot' : (qrPattern.value === 'rounded' ? 'extra-rounded' : (qrPattern.value === 'classy' ? 'extra-rounded' : 'square')),
             color: qrColor.value
        },
        cornersDotOptions: {
             type: qrPattern.value === 'dots' ? 'dot' : 'square',
             color: qrColor.value
        }
    });
};

// Watchers
watch([customQrImage, customBgImage, qrPattern, qrColor, qrBgColor], () => {
    updateQrCode();
    
    if (customQrImage.value) localStorage.setItem('ticketCustomQrImage', customQrImage.value);
    else localStorage.removeItem('ticketCustomQrImage');

    if (customBgImage.value) localStorage.setItem('ticketCustomBgImage', customBgImage.value);
    else localStorage.removeItem('ticketCustomBgImage');
    
    localStorage.setItem('ticketQrPattern', qrPattern.value);
    localStorage.setItem('ticketQrColor', qrColor.value);
    localStorage.setItem('ticketQrBgColor', qrBgColor.value);
});

const handleQrImageUpload = (event) => {
  const file = event.target.files[0];
  if (file) {
    const reader = new FileReader();
    reader.onload = (e) => {
      customQrImage.value = e.target.result;
    };
    reader.readAsDataURL(file);
  }
};

const handleBgImageUpload = (event) => {
  const file = event.target.files[0];
  if (file) {
     const reader = new FileReader();
     reader.onload = (e) => {
        customBgImage.value = e.target.result;
        // Auto-Magic: Set to "Image QR" mode
        bgScale.value = 'cover'; 
        qrBgColor.value = 'rgba(255, 255, 255, 0)'; 
        bgOpacity.value = 0.8; 
        
        localStorage.setItem('ticketCustomBgImage', e.target.result);
        localStorage.setItem('ticketBgScale', 'cover');
        localStorage.setItem('ticketBgOpacity', '0.8');
        localStorage.setItem('ticketQrBgColor', 'rgba(255, 255, 255, 0)');
     };
     reader.readAsDataURL(file);
  }
};

const removeQrImage = () => {
   customQrImage.value = null;
};

const removeBgImage = () => {
   customBgImage.value = null;
   qrBgColor.value = '#ffffff'; // Reset to white if bg removed
};

const resetQrStyle = () => {
    qrPattern.value = 'square';
    qrColor.value = '#000000';
    qrBgColor.value = '#ffffff';
    customQrImage.value = null;
    customBgImage.value = null;
};

const fetchSettings = async () => {
  try {
    const response = await api.get('/settings');
    if (response.data.success) {
      settings.value = response.data.data;
    }
  } catch (error) {
    console.error('Error fetching settings:', error);
  }
};

const fetchMyBookings = async () => {
  try {
    const response = await api.get('/seats/my-bookings');
    if (response.data.success) {
      myBookings.value = response.data.data.bookings || [];
    }
  } catch (error) {
    console.error('Error fetching bookings:', error);
  }
};

const fetchTicket = async () => {
  loading.value = true;
  try {
    const cachedTicket = localStorage.getItem('offline_ticket');
    // If offline, just load from cache immediately
    if (!isOnline.value && cachedTicket) {
      ticket.value = JSON.parse(cachedTicket);
      setTimeout(() => initQrCode(), 100);
      loading.value = false;
      return;
    }

    const response = await api.get('/tickets/me');
    if (response.data.success && response.data.data.tickets) {
      const tickets = response.data.data.tickets;
      ticket.value = tickets.find(t => t.ticketType === 'student') || tickets[0];
      // Init QR code after DOM update
      if (ticket.value) {
         localStorage.setItem('offline_ticket', JSON.stringify(ticket.value));
         setTimeout(() => initQrCode(), 100);
      }
    }
  } catch (error) {
    console.log('No ticket found or offline error:', error);
    // Fallback to cache if request fails (e.g. timeout)
    const cachedTicket = localStorage.getItem('offline_ticket');
    if (cachedTicket) {
      ticket.value = JSON.parse(cachedTicket);
      setTimeout(() => initQrCode(), 100);
    }
  } finally {
    loading.value = false;
  }
};

const generateTicket = async () => {
  generating.value = true;
  try {
    const response = await api.post('/tickets/generate');
    if (response.data.success) {
      await fetchTicket();
      alert('Ticket generated successfully!');
    }
  } catch (error) {
    console.error('Error generating ticket:', error);
    alert(error.response?.data?.message || 'Failed to generate ticket');
  } finally {
    generating.value = false;
  }
};

const downloadTicket = async () => {
  if (!ticketCard.value) return;
  isDownloading.value = true;
  
  try {
    const html2canvas = (await import('html2canvas')).default;
    const canvas = await html2canvas(ticketCard.value, {
      scale: 2, // High resolution
      useCORS: true,
      backgroundColor: '#070b14',
      borderRadius: 40,
      logging: false
    });
    
    const link = document.createElement('a');
    link.href = canvas.toDataURL('image/png', 1.0);
    link.download = `Greenwich_Ticket_${user.value?.studentId || 'Graduation'}.png`;
    link.click();
  } catch (error) {
    console.error('Download failed:', error);
    alert('Failed to download ticket. Please try taking a screenshot.');
  } finally {
    isDownloading.value = false;
  }
};

const deleteTicket = async () => {
  if (!ticket.value || !confirm('Are you sure you want to cancel this ticket? This action cannot be undone.')) return;
  alert('Please contact support to cancel your ticket.');
};

const formatDate = (dateStr) => {
  if (!dateStr) return 'N/A';
  return new Date(dateStr).toLocaleString('en-GB', { day: '2-digit', month: '2-digit', year: 'numeric', hour: 'numeric', minute: '2-digit', hour12: true });
};

const handleOnline = () => { isOnline.value = true; fetchTicket(); };
const handleOffline = () => { isOnline.value = false; };

// Sync QR color with theme
let themeObserver = null;

onMounted(() => {
  window.addEventListener('online', handleOnline);
  window.addEventListener('offline', handleOffline);
  fetchTicket();
  fetchSettings();
  fetchMyBookings();

  // Watch for theme changes
  themeObserver = new MutationObserver(() => {
     const isDark = document.documentElement.classList.contains('dark');
     if (!localStorage.getItem('ticketQrColor')) {
        qrColor.value = isDark ? '#ffffff' : '#000000';
     }
     if (!localStorage.getItem('ticketQrBgColor')) {
        qrBgColor.value = isDark ? '#000000' : '#ffffff';
     }
  });
  themeObserver.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
});

onUnmounted(() => {
  window.removeEventListener('online', handleOnline);
  window.removeEventListener('offline', handleOffline);
  if (themeObserver) themeObserver.disconnect();
});
</script>
