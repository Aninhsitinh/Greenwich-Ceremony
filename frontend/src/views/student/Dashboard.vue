<template>
  <ResponsiveLayout
    :navigation="navigation"
    :bottom-navigation="bottomNavigation"
    :page-title="$t('student.dashboard')"
  >
    <!-- Celebration Trigger -->
    <Celebration :trigger="progressPercentage === 100" />

    <!-- Offline Banner -->
    <div v-if="!isOnline" class="w-full max-w-7xl mx-auto px-4 pt-4">
      <div class="bg-amber-100 dark:bg-amber-900/30 border border-amber-200 dark:border-amber-800 text-amber-800 dark:text-amber-300 px-4 py-3 rounded-xl flex items-center gap-3">
        <span class="material-symbols-outlined">wifi_off</span>
        <span class="font-medium text-sm">You're offline. Displaying cached dashboard information.</span>
      </div>
    </div>

    <div class="w-full max-w-7xl mx-auto px-4 py-6 space-y-6">
      <!-- Hero Section -->
      <!-- Hero Section (Cosmic Vibe) -->
      <div class="glass-card relative overflow-hidden group border-none">
        <!-- Animated Background Mesh -->
        <div class="absolute inset-0 bg-gradient-to-br from-blue-900/40 via-purple-900/40 to-pink-900/40 animate-mesh opacity-40"></div>
        <div class="absolute inset-0 opacity-10 pointer-events-none bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] dark:mix-blend-overlay"></div>
        
        <div class="relative z-10 p-8 flex items-start justify-between flex-wrap gap-8">
          <div class="flex-1 space-y-6">
            <!-- Header Group -->
            <div class="flex items-center gap-5">
              <div class="w-14 h-14 p-2 bg-white rounded-2xl shadow-premium">
                <img 
                  src="@/assets/images/Icon-Truong-Dai-hoc-Greenwich-Viet-Nam.webp" 
                  alt="Greenwich" 
                  class="w-full h-full object-contain"
                />
              </div>
              <div class="h-10 w-px bg-white/20"></div>
              <div class="px-4 py-1.5 rounded-full bg-emerald-500/10 border border-emerald-500/30 backdrop-blur-sm flex items-center gap-2 shadow-glow">
                <span class="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
                <span class="text-[10px] font-black text-emerald-500 uppercase tracking-[0.1em]">{{ $t('student.active_registration') }}</span>
              </div>
            </div>
            
            <div class="space-y-2">
              <h1 class="text-4xl md:text-5xl font-black text-gray-900 dark:text-white tracking-tight">
                {{ $t('student.welcome') }}, <span class="bg-clip-text text-transparent bg-gradient-to-r from-blue-600 to-purple-600">{{ user?.fullName || 'Student' }}</span>!
              </h1>
              <p class="text-gray-600 dark:text-gray-400 text-xl font-medium">{{ $t('student.graduation_ceremony') }}</p>
            </div>
            
            <!-- Progress Tracker -->
            <div class="max-w-md glass p-5 rounded-2xl border-white/50 dark:border-white/5 shadow-premium">
              <div class="flex justify-between items-center mb-3">
                <span class="text-xs font-black uppercase tracking-widest text-gray-500 dark:text-gray-400">{{ $t('student.journey_progress') }}</span>
                <span class="px-2 py-1 rounded-lg bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 text-xs font-bold">
                  {{ completedTasks }}/{{ checklist.length }} Steps
                </span>
              </div>
              <div class="h-3 rounded-full bg-gray-100 dark:bg-gray-800 overflow-hidden relative">
                <div 
                  class="h-full bg-gradient-to-r from-blue-600 via-purple-500 to-pink-500 shadow-glow transition-all duration-1000 ease-out"
                  :style="{ width: progressPercentage + '%' }"
                ></div>
              </div>
              <div class="flex items-center justify-between mt-3">
                 <p class="text-xs font-bold text-gray-900 dark:text-white">{{ progressPercentage }}% {{ $t('student.complete') }}</p>
                 <span class="text-[10px] text-gray-400 font-medium uppercase tracking-tighter italic">Almost there!</span>
              </div>
            </div>
          </div>
          
          <!-- Countdown (Premium Style) -->
          <div class="glass p-8 rounded-3xl border-white/60 dark:border-white/5 text-center min-w-[240px] shadow-glow transform hover:scale-105 transition-transform duration-500">
            <p class="text-[10px] uppercase tracking-[0.3em] mb-6 font-black text-blue-600 dark:text-blue-400">{{ $t('student.ceremony_in') }}</p>
            <div class="grid grid-cols-3 gap-4 mb-6">
              <div class="space-y-1">
                <div class="text-3xl font-black text-gray-900 dark:text-white">{{ countdown.days }}</div>
                <p class="text-[8px] uppercase tracking-widest text-gray-400 font-black">{{ $t('student.days') }}</p>
              </div>
              <div class="space-y-1">
                <div class="text-3xl font-black text-gray-900 dark:text-white">{{ countdown.hours }}</div>
                <p class="text-[8px] uppercase tracking-widest text-gray-400 font-black">{{ $t('student.hours') }}</p>
              </div>
              <div class="space-y-1">
                <div class="text-3xl font-black text-gray-900 dark:text-white">{{ countdown.mins }}</div>
                <p class="text-[8px] uppercase tracking-widest text-gray-400 font-black">{{ $t('student.mins') }}</p>
              </div>
            </div>
            <div class="pt-5 border-t border-gray-100 dark:border-gray-800 flex items-center justify-center gap-3">
                <div class="p-1.5 rounded-lg bg-blue-50 dark:bg-blue-900/20">
                  <span class="material-symbols-outlined text-blue-600 text-lg">calendar_month</span>
                </div>
                <span class="text-sm font-black text-gray-900 dark:text-white tracking-widest">
                  {{ ceremonyDate ? new Date(ceremonyDate).toLocaleDateString('en-GB', { day: '2-digit', month: '2-digit' }) : 'MAR 13' }}
                </span>
            </div>
          </div>
        </div>
      </div>



      <!-- Stats Cards (Premium v2) -->
      <div class="grid grid-cols-2 lg:grid-cols-5 gap-4">
        <template v-if="loading">
          <div v-for="i in 5" :key="i" class="glass-card p-5 h-28 flex flex-col justify-between border-transparent">
            <SkeletonLoader width="32px" height="32px" />
            <SkeletonLoader width="100%" height="20px" />
          </div>
        </template>
        <template v-else>
          <div
            v-for="stat in stats"
            :key="stat.label"
            class="glass p-5 rounded-2xl hover-lift group border-transparent relative overflow-hidden"
          >
            <!-- Decorative circle -->
            <div class="absolute -top-4 -right-4 w-12 h-12 rounded-full opacity-10 group-hover:scale-150 transition-transform duration-700" :class="stat.iconBgClass"></div>
            
            <div class="flex items-start justify-between mb-4 relative z-10">
              <div 
                class="w-10 h-10 rounded-xl flex items-center justify-center text-white shadow-lg"
                :class="stat.iconBgClass"
              >
                <span class="material-symbols-outlined text-xl">{{ stat.icon }}</span>
              </div>
              <span v-if="stat.badge" class="px-2 py-0.5 rounded-full text-[8px] font-black uppercase tracking-widest shadow-sm" :class="stat.badgeClass">{{ stat.badge }}</span>
            </div>
            <p class="text-3xl font-black text-gray-900 dark:text-white mb-1 italic tracking-tighter">{{ stat.value }}</p>
            <p class="text-[10px] text-gray-500 dark:text-gray-400 font-bold uppercase tracking-[0.1em]">{{ stat.label }}</p>
          </div>
        </template>
      </div>



        <!-- Journey Checklist -->
        <div class="glass-card p-8 border-none shadow-premium relative overflow-hidden group">
          <div class="flex items-center justify-between mb-8">
            <div class="space-y-1">
              <h2 class="text-2xl font-black text-gray-900 dark:text-white flex items-center gap-3">
                {{ $t('journey.title') }}
              </h2>
              <p class="text-[10px] text-gray-400 font-bold uppercase tracking-widest pl-9">{{ $t('journey.subtitle') }}</p>
            </div>
            <div class="px-4 py-2 rounded-xl bg-blue-50 dark:bg-blue-900/20 border border-blue-100 dark:border-blue-800 shadow-sm">
              <span class="text-sm font-black text-blue-600 dark:text-blue-400">{{ completedTasks }} / {{ checklist.length }}</span>
            </div>
          </div>

          <div class="grid grid-cols-1 gap-4">
            <template v-if="loading">
               <div v-for="i in 5" :key="i" class="p-5 rounded-3xl border border-gray-100 dark:border-gray-800 flex items-center gap-5">
                  <SkeletonLoader width="40px" height="40px" variant="circle" />
                  <div class="flex-1 space-y-2">
                    <SkeletonLoader width="60%" height="18px" />
                    <SkeletonLoader width="40%" height="14px" />
                  </div>
               </div>
            </template>
            <template v-else>
              <div
                v-for="(item, index) in checklist"
                :key="item.label"
                @click="!item.locked && $router.push(item.path)"
                class="group p-5 rounded-3xl border-2 transition-all duration-300 relative overflow-hidden"
                :class="[
                  item.locked 
                    ? 'bg-gray-50/30 dark:bg-gray-900/10 border-gray-100/50 dark:border-gray-800/30 opacity-60 cursor-not-allowed' 
                    : item.completed
                      ? 'bg-emerald-50/50 dark:bg-emerald-900/10 border-emerald-100/50 dark:border-emerald-800/20 hover:border-emerald-300 cursor-pointer shadow-sm hover:shadow-glow'
                      : 'bg-white dark:bg-gray-800/50 border-gray-100 dark:border-gray-700 hover:border-blue-500/50 hover:shadow-premium hover:-translate-y-1 cursor-pointer'
                ]"
              >
                <div class="flex items-center gap-5 relative z-10">
                  <!-- Step Number -->
                  <div class="w-10 h-10 rounded-2xl flex items-center justify-center font-black text-xs shadow-inner" 
                    :class="item.completed ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-400' : 'bg-gray-100 text-gray-400 dark:bg-gray-700 dark:text-gray-500'">
                    {{ (index + 1).toString().padStart(2, '0') }}
                  </div>
                  
                  <div class="w-12 h-12 rounded-2xl flex items-center justify-center transition-all duration-500 group-hover:scale-110 shadow-lg" :class="{
                    'bg-gradient-to-br from-blue-600 to-purple-600 text-white shadow-glow': !item.locked && !item.completed,
                    'bg-emerald-500 text-white shadow-emerald-500/20': item.completed,
                    'bg-gray-200 text-gray-400 dark:bg-gray-800': item.locked
                  }">
                    <span v-if="item.locked" class="material-symbols-outlined text-xl">lock</span>
                    <span v-else-if="item.completed" class="material-symbols-outlined text-xl italic font-black">done_all</span>
                    <span v-else class="material-symbols-outlined text-xl">{{ item.icon }}</span>
                  </div>

                  <div class="flex-1 min-w-0">
                    <p class="font-black text-lg tracking-tight mb-0.5" :class="{
                      'text-gray-900 dark:text-white': !item.locked,
                      'text-gray-400 dark:text-gray-600': item.locked,
                      'text-emerald-600 dark:text-emerald-400': item.completed
                    }">
                      {{ item.label }}
                    </p>
                    <p class="text-xs text-gray-500 dark:text-gray-500 font-medium tracking-tight">{{ item.description }}</p>
                  </div>

                  <!-- Action / Status Badge -->
                  <button
                    v-if="!item.completed && !item.locked"
                    class="px-5 py-2.5 rounded-xl bg-gray-900 hover:bg-black dark:bg-white dark:hover:bg-gray-100 text-white dark:text-gray-900 text-xs font-black transition-all shadow-lg active:scale-95"
                    @click.stop="$router.push(item.path)"
                  >
                    {{ item.action }}
                  </button>
                  <div v-else-if="item.completed" class="flex flex-col items-center">
                    <div class="w-8 h-8 rounded-full bg-emerald-500/10 flex items-center justify-center text-emerald-500 mb-1">
                      <span class="material-symbols-outlined text-sm">verified</span>
                    </div>
                    <span class="text-[8px] font-black uppercase text-emerald-500/80 tracking-widest">{{ $t('common.success_badge') }}</span>
                  </div>
                  <div v-else class="text-[10px] font-black text-gray-300 dark:text-gray-700 uppercase tracking-widest">{{ $t('common.locked') }}</div>
                </div>
              </div>
            </template>
          </div>
        </div>
        <!-- Logistics and Payments Row -->
        <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <!-- Item Collection Status -->
          <div v-if="registrationData" class="glass-card p-8 border-none shadow-premium relative overflow-hidden group">
            <div class="mb-8">
              <h2 class="text-2xl font-black text-gray-900 dark:text-white flex items-center gap-3">
                <span class="material-symbols-outlined text-purple-600">inventory_2</span>
                {{ $t('student.logistics_status') }}
              </h2>
              <p class="text-[10px] text-gray-400 font-bold uppercase tracking-widest pl-9">{{ $t('student.collected') }} Status</p>
            </div>
            
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-6">
              <!-- Invitation Card -->
              <div 
                class="group/item p-5 rounded-2xl border-2 transition-all duration-300 flex items-center gap-4 text-left relative overflow-hidden"
                :class="registrationData.invitationCollected 
                  ? 'bg-emerald-500/5 dark:bg-emerald-500/10 border-emerald-500/20 shadow-sm' 
                  : 'bg-white dark:bg-gray-800/50 border-gray-100 dark:border-gray-800 shadow-sm'">
                
                <div class="w-12 h-12 rounded-2xl flex items-center justify-center transition-all shadow-lg"
                  :class="registrationData.invitationCollected ? 'bg-emerald-500 text-white shadow-emerald-500/30' : 'bg-gray-100 dark:bg-gray-700 text-gray-400'">
                  <span class="material-symbols-outlined text-2xl">{{ registrationData.invitationCollected ? 'verified' : 'mail' }}</span>
                </div>
                <div class="flex-1">
                  <p class="text-[9px] font-black uppercase tracking-widest text-gray-400 mb-1">{{ $t('student.invitation') }}</p>
                  <p class="font-black text-sm tracking-tight" :class="registrationData.invitationCollected ? 'text-emerald-600 dark:text-emerald-400' : 'text-gray-400'">
                    {{ registrationData.invitationCollected ? $t('common.collected').toUpperCase() : $t('student.pending').toUpperCase() }}
                  </p>
                </div>
              </div>

              <!-- Wristband -->
              <div 
                class="group/item p-5 rounded-2xl border-2 transition-all duration-300 flex items-center gap-4 text-left relative overflow-hidden"
                :class="registrationData.wristbandCollected 
                  ? 'bg-blue-500/5 dark:bg-blue-500/10 border-blue-500/20 shadow-sm' 
                  : 'bg-white dark:bg-gray-800/50 border-gray-100 dark:border-gray-800 shadow-sm'">
                
                <div class="w-12 h-12 rounded-2xl flex items-center justify-center transition-all shadow-lg"
                  :class="registrationData.wristbandCollected ? 'bg-blue-500 text-white shadow-blue-500/30' : 'bg-gray-100 dark:bg-gray-700 text-gray-400'">
                  <span class="material-symbols-outlined text-2xl">{{ registrationData.wristbandCollected ? 'watch' : 'stadium' }}</span>
                </div>
                <div class="flex-1">
                  <p class="text-[9px] font-black uppercase tracking-widest text-gray-400 mb-1">{{ $t('student.wristband') }}</p>
                  <p class="font-black text-sm tracking-tight" :class="registrationData.wristbandCollected ? 'text-blue-600 dark:text-blue-400' : 'text-gray-400'">
                    {{ registrationData.wristbandCollected ? $t('common.collected').toUpperCase() : $t('student.pending').toUpperCase() }}
                  </p>
                </div>
              </div>
            </div>

            <div v-if="registrationData.collectionConfirmedAt" class="p-4 bg-gray-50/50 dark:bg-gray-900/50 backdrop-blur-sm rounded-2xl border border-gray-100 dark:border-gray-800 flex items-center gap-3">
              <div class="w-8 h-8 rounded-xl bg-gray-100 dark:bg-gray-800 flex items-center justify-center text-gray-400">
                <span class="material-symbols-outlined text-sm">history</span>
              </div>
              <p class="text-[10px] font-bold text-gray-500 uppercase tracking-widest leading-relaxed">
                {{ $t('student.confirmed_by') }} {{ registrationData.collectionConfirmedBy?.fullName || 'Academic Office' }} {{ $t('student.on') }} <span class="text-blue-600">{{ formatDateShort(registrationData.collectionConfirmedAt) }}</span>
              </p>
            </div>
          </div>

          <!-- Refund Status (Compact & Premium) -->
          <div v-if="registrationData && registrationData.isDepositRefunded" class="glass-card p-8 border-none shadow-premium relative overflow-hidden group">
             <div class="absolute -right-12 -bottom-12 w-48 h-48 bg-emerald-500/5 rounded-full mix-blend-multiply filter blur-3xl"></div>
             
             <div class="mb-8">
              <h2 class="text-2xl font-black text-gray-900 dark:text-white flex items-center gap-3">
                <span class="material-symbols-outlined text-emerald-500">account_balance_wallet</span>
                {{ $t('student.deposit_refund') }}
              </h2>
              <p class="text-[10px] text-gray-400 font-bold uppercase tracking-widest pl-9">Transaction Completed</p>
            </div>
            
            <div class="p-6 rounded-3xl bg-emerald-500/5 dark:bg-emerald-500/10 border-2 border-emerald-500/20 flex items-center gap-6 relative z-10">
              <div class="w-16 h-16 rounded-2xl bg-emerald-500 text-white flex items-center justify-center shadow-glow shadow-emerald-500/40">
                <span class="material-symbols-outlined text-3xl font-black italic">payments</span>
              </div>
              <div class="flex-1">
                <p class="text-[10px] font-black uppercase tracking-[0.2em] text-emerald-600 dark:text-emerald-400 mb-2">{{ $t('student.amount_refunded').toUpperCase() }}</p>
                <div class="flex items-baseline gap-2">
                  <h3 class="text-3xl font-black text-gray-900 dark:text-white tracking-tighter">
                    {{ formatCurrency(registrationData.refundAmount) }}
                  </h3>
                  <span class="text-emerald-500/40 text-[10px] font-black italic tracking-tighter">VND</span>
                </div>
              </div>
            </div>
            <p class="text-[9px] font-bold text-gray-400 dark:text-gray-600 mt-4 text-center uppercase tracking-widest italic">
              {{ $t('student.processed_on') }} {{ formatDateShort(registrationData.refundDate) }}
            </p>
          </div>
        </div>
      </div>

      <!-- Timeline Section -->
      <div class="glass-card p-8 border-none shadow-premium relative overflow-hidden group">
        <div class="mb-8">
          <h2 class="text-2xl font-black text-gray-900 dark:text-white flex items-center gap-3">
            <span class="material-symbols-outlined text-indigo-500">auto_awesome_motion</span>
            {{ $t('student.timeline_title') }}
          </h2>
          <p class="text-[10px] text-gray-400 font-bold uppercase tracking-widest pl-9">{{ $t('student.timeline_subtitle') }}</p>
        </div>

        <div class="grid md:grid-cols-4 gap-6">
          <div
            v-for="(event, index) in timeline"
            :key="event.title"
            class="relative p-6 rounded-3xl border-2 transition-all duration-300 hover:shadow-premium group/event"
            :class="[
              event.status === 'completed' ? 'bg-gray-50/50 dark:bg-gray-900/20 border-gray-100 dark:border-gray-800/50 opacity-80' : 
              event.status === 'active' ? 'bg-white dark:bg-gray-800 border-indigo-500 shadow-glow ring-4 ring-indigo-500/10' :
              'bg-white dark:bg-gray-800/50 border-gray-100 dark:border-gray-700'
            ]"
          >
            <!-- Status Badge -->
            <div class="flex justify-between items-start mb-6">
              <div class="w-10 h-10 rounded-2xl flex items-center justify-center text-white shadow-lg" :class="event.badgeClass.includes('green') ? 'bg-emerald-500 shadow-emerald-500/20' : event.badgeClass.includes('amber') ? 'bg-amber-500 shadow-amber-500/20' : 'bg-indigo-500 shadow-indigo-500/20'">
                <span class="material-symbols-outlined text-xl">{{ event.icon }}</span>
              </div>
              <span class="px-3 py-1 rounded-full text-[8px] font-black uppercase tracking-widest bg-gray-100 dark:bg-gray-900/50 text-gray-500">
                {{ event.status }}
              </span>
            </div>
            
            <h3 class="font-black text-lg text-gray-900 dark:text-white mb-2 tracking-tight line-clamp-1 group-hover/event:text-indigo-600 transition-colors">{{ event.title }}</h3>
            <p class="text-[10px] text-gray-500 dark:text-gray-400 mb-6 font-medium leading-relaxed line-clamp-2">{{ event.description }}</p>
            
            <div class="space-y-3 pt-4 border-t border-gray-50 dark:border-gray-800/50">
              <div class="flex items-center gap-3">
                <div class="w-6 h-6 rounded-lg bg-gray-50 dark:bg-gray-900 flex items-center justify-center text-gray-400">
                  <span class="material-symbols-outlined text-sm">calendar_month</span>
                </div>
                <span class="text-[11px] font-black tracking-tight text-gray-700 dark:text-gray-300">{{ event.date }}</span>
              </div>
              <div class="flex items-center gap-3">
                <div class="w-6 h-6 rounded-lg bg-gray-50 dark:bg-gray-900 flex items-center justify-center text-gray-400">
                  <span class="material-symbols-outlined text-sm">schedule</span>
                </div>
                <span class="text-[11px] font-black tracking-tight text-gray-700 dark:text-gray-300">{{ event.time }}</span>
              </div>
              <div class="flex items-center gap-3">
                <div class="w-6 h-6 rounded-lg bg-gray-50 dark:bg-gray-900 flex items-center justify-center text-gray-400">
                  <span class="material-symbols-outlined text-sm">location_on</span>
                </div>
                <span class="text-[11px] font-black tracking-tight text-gray-700 dark:text-gray-300 line-clamp-1">{{ event.location }}</span>
              </div>
            </div>
            
            <a 
              v-if="event.mapLink" 
              :href="event.mapLink" 
              target="_blank" 
              class="mt-6 w-full flex items-center justify-center gap-2 py-2 px-4 rounded-xl bg-gray-50 hover:bg-indigo-50 dark:bg-gray-900 dark:hover:bg-indigo-900/20 text-gray-400 hover:text-indigo-600 dark:hover:text-indigo-400 text-[10px] font-black uppercase tracking-widest transition-all border border-transparent hover:border-indigo-200 dark:hover:border-indigo-800"
            >
              <span class="material-symbols-outlined text-sm">map</span>
              {{ $t('student.navigate') }}
            </a>
          </div>
        </div>
      </div>
    


  </ResponsiveLayout>
</template>

<script setup>
import { ref, computed, onMounted, onActivated, onUnmounted } from 'vue';
import { useI18n } from 'vue-i18n';
import { useRouter } from 'vue-router';
import { useAuthStore } from '@/stores/auth';
import ResponsiveLayout from '@/components/ResponsiveLayout.vue';
import api from '@/services/api';
import socketService from '@/services/socketService';
import Celebration from '@/components/Celebration.vue';
import SkeletonLoader from '@/components/SkeletonLoader.vue';
import html2canvas from 'html2canvas';

const shareTemplate = ref(null);
const isGeneratingCard = ref(false);
const currentPulseKey = ref('registered'); // registered, in_queue, ready, on_stage, completed
const estWaitTime = ref(15);

const pulseSteps = [
  { key: 'registered', label: 'Registered', icon: 'app_registration' },
  { key: 'in_queue', label: 'In Queue', icon: 'hourglass_empty' },
  { key: 'ready', label: 'Get Ready', icon: 'notifications_active' },
  { key: 'on_stage', label: 'On Stage', icon: 'mic' },
  { key: 'completed', label: 'Completed', icon: 'auto_awesome' }
];

const currentPulseLabel = computed(() => {
  return pulseSteps.find(s => s.key === currentPulseKey.value)?.label || 'Awaiting Status';
});

const isPulseStepCompleted = (key) => {
  const stepsKeys = pulseSteps.map(s => s.key);
  const currentIdx = stepsKeys.indexOf(currentPulseKey.value);
  const targetIdx = stepsKeys.indexOf(key);
  return targetIdx < currentIdx;
};

const formatDateShort = (date) => {
    if (!date) return '2026';
    return new Date(date).toLocaleDateString('en-GB', { day: '2-digit', month: 'short' });
};

const formatCurrency = (amount) => {
  if (!amount) return '0';
  return new Intl.NumberFormat('vi-VN').format(amount);
};

const generateShareCard = async () => {
    isGeneratingCard.value = true;
    try {
        await new Promise(r => setTimeout(r, 500)); // Brief delay for styles
        const canvas = await html2canvas(shareTemplate.value, {
            useCORS: true,
            scale: 2,
            backgroundColor: '#0a0f1d'
        });
        
        const link = document.createElement('a');
        link.download = `Greenwich_Journey_${user.value?.fullName?.replace(/\s+/g, '_')}.png`;
        link.href = canvas.toDataURL('image/png');
        link.click();
    } catch (err) {
        console.error('Failed to generate share card:', err);
    } finally {
        isGeneratingCard.value = false;
    }
};

const router = useRouter();
const authStore = useAuthStore();
const { t } = useI18n();
const user = computed(() => authStore.user);

// Journey tracking data
const registrationData = ref(null);
const ticketData = ref(null);
const seatData = ref(null);
const gownCollectionData = ref(null); // Track gown collection request
const paymentData = ref(null);
const loading = ref(true);
const updatingCollection = ref(false);
const isOnline = ref(navigator.onLine);

// Countdown
const countdown = ref({ days: 0, hours: 0, mins: 0 });
const ceremonyDate = ref(null);
const ceremonyLocation = ref(null);
const ceremonyMapLink = ref(null);
const registrationDeadline = ref(null);
const gownCollectionStartDate = ref(null);
const gownCollectionEndDate = ref(null);
const gownCollectionLocation = ref(null);
const gownCollectionMapLink = ref(null);
const rehearsalDate = ref(null);
const rehearsalLocation = ref(null);
const rehearsalMapLink = ref(null);

const updateCountdown = () => {
  const targetDate = ceremonyDate.value ? new Date(ceremonyDate.value) : new Date('2026-03-13T09:00:00');
  const now = new Date();
  const diff = targetDate - now;

  if (diff > 0) {
    countdown.value = {
      days: Math.floor(diff / (1000 * 60 * 60 * 24)),
      hours: Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60)),
      mins: Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60))
    };
  }
};

// Cache helpers
const loadDashboardCache = () => {
    const cachedDashboard = localStorage.getItem('offline_dashboard');
    if (cachedDashboard) {
       const cache = JSON.parse(cachedDashboard);
       ceremonyDate.value = cache.settings?.ceremonyDate;
       ceremonyLocation.value = cache.settings?.ceremonyLocation;
       ceremonyMapLink.value = cache.settings?.ceremonyMapLink;
       registrationDeadline.value = cache.settings?.registrationDeadline;
       gownCollectionStartDate.value = cache.settings?.gownCollectionStartDate;
       gownCollectionEndDate.value = cache.settings?.gownCollectionEndDate;
       gownCollectionLocation.value = cache.settings?.gownCollectionLocation;
       gownCollectionMapLink.value = cache.settings?.gownCollectionMapLink;
       rehearsalDate.value = cache.settings?.rehearsalDate;
       rehearsalLocation.value = cache.settings?.rehearsalLocation;
       rehearsalMapLink.value = cache.settings?.rehearsalMapLink;
       registrationData.value = cache.registration;
       ticketData.value = cache.ticket;
       seatData.value = cache.seats;
       gownCollectionData.value = cache.gown;
       paymentData.value = cache.payments;
       updateCountdown();
    }
};

const saveDashboardCache = () => {
    localStorage.setItem('offline_dashboard', JSON.stringify({
      settings: {
        ceremonyDate: ceremonyDate.value,
        ceremonyLocation: ceremonyLocation.value,
        ceremonyMapLink: ceremonyMapLink.value,
        registrationDeadline: registrationDeadline.value,
        gownCollectionStartDate: gownCollectionStartDate.value,
        gownCollectionEndDate: gownCollectionEndDate.value,
        gownCollectionLocation: gownCollectionLocation.value,
        gownCollectionMapLink: gownCollectionMapLink.value,
        rehearsalDate: rehearsalDate.value,
        rehearsalLocation: rehearsalLocation.value,
        rehearsalMapLink: rehearsalMapLink.value,
      },
      registration: registrationData.value,
      ticket: ticketData.value,
      seats: seatData.value,
      gown: gownCollectionData.value,
      payments: paymentData.value
    }));
};

// Load journey progress
const loadJourneyProgress = async () => {
  loading.value = true;
  try {
    if (!isOnline.value) {
      loadDashboardCache();
      loading.value = false;
      return;
    }

    // Load system settings first
    try {
      const settingsRes = await api.get('/settings');
      if (settingsRes.data.success) {
        ceremonyDate.value = settingsRes.data.data.ceremonyDate;
        ceremonyLocation.value = settingsRes.data.data.ceremonyLocation;
        ceremonyMapLink.value = settingsRes.data.data.ceremonyMapLink;
        registrationDeadline.value = settingsRes.data.data.registrationDeadline;
        gownCollectionStartDate.value = settingsRes.data.data.gownCollectionStartDate;
        gownCollectionEndDate.value = settingsRes.data.data.gownCollectionEndDate;
        gownCollectionLocation.value = settingsRes.data.data.gownCollectionLocation;
        gownCollectionMapLink.value = settingsRes.data.data.gownCollectionMapLink;
        rehearsalDate.value = settingsRes.data.data.rehearsalDate;
        rehearsalLocation.value = settingsRes.data.data.rehearsalLocation;
        rehearsalMapLink.value = settingsRes.data.data.rehearsalMapLink;
        updateCountdown();
      }
    } catch (err) {
      console.error('Error loading settings:', err);
    }
    // Load registration
    try {
      const regRes = await api.get('/registrations/me');
      if (regRes.data.success) {
        registrationData.value = regRes.data.data.registration;
      }
    } catch (err) {
      if (err.response?.status !== 404) {
        console.error('Error loading registration:', err);
      }
    }

    // Load ticket
    try {
      const ticketRes = await api.get('/tickets/me');
      if (ticketRes.data.success && ticketRes.data.data.tickets.length > 0) {
        ticketData.value = ticketRes.data.data.tickets[0];
      }
    } catch (err) {
      if (err.response?.status !== 404) {
        console.error('Error loading ticket:', err);
      }
    }

    // Load seats
    try {
      const seatsRes = await api.get('/seats/my-bookings');
      if (seatsRes.data.success) {
        seatData.value = seatsRes.data.data.bookings || [];
      }
    } catch (err) {
      if (err.response?.status !== 404) {
        console.error('Error loading seats:', err);
      }
    }

    // Load gown collection request
    try {
      const gownRes = await api.get('/gown-collection/my-collection');
      if (gownRes.data.success && gownRes.data.data.gownCollection) {
        gownCollectionData.value = gownRes.data.data.gownCollection;
      }
    } catch (err) {
      if (err.response?.status !== 404) {
        console.error('Error loading gown collection:', err);
      }
    }

    // Load payments
    try {
      const paymentRes = await api.get('/payments/my-payments');
      if (paymentRes.data.success) {
        paymentData.value = paymentRes.data.data.payments;
      }
    } catch (error) {
       console.error('Error loading payments:', error);
    }
    
    // Save cache after all successful fetches
    saveDashboardCache();
  } catch (err) {
    console.error('General loading error', err);
    loadDashboardCache();
  } finally {
    loading.value = false;
  }
};

const toggleCollection = async (item) => {
    if (!registrationData.value) return;

    updatingCollection.value = true;
    try {
        const payload = {};
        if (item === 'invitation') {
            payload.invitationCollected = !registrationData.value.invitationCollected;
        } else {
            payload.wristbandCollected = !registrationData.value.wristbandCollected;
        }

        const response = await api.put('/registrations/me/logistics', payload);
        if (response.data.success) {
            registrationData.value = { 
                ...registrationData.value, 
                ...response.data.data.registration 
            };
        }
    } catch (err) {
        console.error('Error updating collection:', err);
    } finally {
        updatingCollection.value = false;
    }
};

const handleOnline = () => { isOnline.value = true; updateCountdown(); loadJourneyProgress(); };
const handleOffline = () => { isOnline.value = false; };

onMounted(() => {
  window.addEventListener('online', handleOnline);
  window.addEventListener('offline', handleOffline);
  updateCountdown();
  setInterval(updateCountdown, 60000);
  loadJourneyProgress();

  // Socket connection for real-time updates
  if (authStore.user) {
    socketService.emit('ceremony:join', { 
        role: authStore.user.role, 
        name: authStore.user.fullName 
    });
  }

  socketService.on('student:logistics_updated', (updatedRegistration) => {
    if (registrationData.value && registrationData.value.id === updatedRegistration.id) {
        registrationData.value = { ...registrationData.value, ...updatedRegistration };
    }
  });

  socketService.on('logistics:updated', (data) => {
    // If it's about me, update my data
    if (registrationData.value && registrationData.value.id === data.registrationId) {
        registrationData.value = {
            ...registrationData.value,
            invitationCollected: data.invitationCollected,
            wristbandCollected: data.wristbandCollected,
            collectionConfirmedAt: data.collectionConfirmedAt,
            collectionConfirmedBy: { fullName: data.confirmedBy }
        };
    }
  });


});

onUnmounted(() => {
  window.removeEventListener('online', handleOnline);
  window.removeEventListener('offline', handleOffline);
});

// Reload data when navigating back to Dashboard
onActivated(() => {
  loadJourneyProgress();
});

const formatDate = (date) => {
  if (!date) return '';
  return new Date(date).toLocaleDateString('en-GB', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });
};

// Navigation - Simplified and organized by flow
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

// Journey
const checklist = computed(() => {
  return [
    {
      label: t('journey.registration.label'),
      description: t('journey.registration.desc'),
      completed: !!registrationData.value,
      path: '/student/registration',
      action: t('journey.registration.action'),
      icon: 'edit_document',
      locked: false
    },
    {
      label: t('journey.ticket.label'),
      description: t('journey.ticket.desc'),
      completed: !!ticketData.value,
      path: '/student/ticket',
      action: t('journey.ticket.action'),
      icon: 'qr_code_2',
      locked: !registrationData.value
    },
    {
      label: t('journey.gown.label'),
      description: t('journey.gown.desc'),
      completed: !!gownCollectionData.value,
      path: '/student/gown-collection',
      action: t('journey.gown.action'),
      icon: 'checkroom',
      locked: !ticketData.value
    },
    {
      label: t('journey.payment.label'),
      description: t('journey.payment.desc'),
      completed: !!user.value?.journeyPaymentCompleted,
      path: '/student/booking-confirmation',
      action: t('journey.payment.action'),
      icon: 'payments',
      locked: !gownCollectionData.value
    },
    {
      label: t('journey.seats.label'),
      description: t('journey.seats.desc'),
      completed: !!seatData.value && seatData.value.length > 0,
      path: '/student/seat-booking',
      action: t('journey.seats.action'),
      icon: 'event_seat',
      locked: !user.value?.journeyPaymentCompleted
    },
    {
      label: 'Gown Return',
      description: 'Return your gown at the collection point after the ceremony',
      completed: gownCollectionData.value?.status === 'returned',
      path: '/student/gown-collection',
      action: 'Check Status',
      icon: 'assignment_return',
      locked: gownCollectionData.value?.status !== 'collected'
    }
  ];
});

const completedTasks = computed(() => checklist.value.filter(item => item.completed).length);
const progressPercentage = computed(() => Math.round((completedTasks.value / checklist.value.length) * 100));

// Stats
const stats = computed(() => {
  const isRegistered = registrationData.value && registrationData.value.registrationStatus !== 'cancelled';
  const gownStatus = gownCollectionData.value?.status ? 
    gownCollectionData.value.status.charAt(0).toUpperCase() + gownCollectionData.value.status.slice(1) : 
    'Pending';

  return [
    {
      icon: 'how_to_reg',
      value: isRegistered ? 'Done' : 'Pending',
      label: 'Registration',
      badge: isRegistered ? 'SUCCESS' : '',
      badgeClass: isRegistered 
        ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400' 
        : 'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400',
      iconBgClass: isRegistered ? 'bg-green-600' : 'bg-amber-500'
    },
    {
      icon: 'confirmation_number',
      value: ticketData.value ? '1' : '0',
      label: 'Tickets',
      iconBgClass: ticketData.value ? 'bg-blue-600' : 'bg-gray-400'
    },
    {
      icon: 'event_seat',
      value: seatData.value ? seatData.value.length.toString() : '0',
      label: 'Seats Booked',
      iconBgClass: seatData.value && seatData.value.length > 0 ? 'bg-purple-600' : 'bg-gray-400'
    },
    {
      icon: 'checkroom',
      value: gownStatus,
      label: 'Gown Status',
      iconBgClass: gownCollectionData.value ? 'bg-indigo-600' : 'bg-amber-500'
    },
    {
      icon: 'schedule',
      value: countdown.value?.days || 0,
      label: 'Days Left',
      badge: 'SOON',
      badgeClass: 'bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-400',
      iconBgClass: 'bg-orange-600'
    }
  ];
});

// Timeline
const timeline = computed(() => [
  {
    title: 'Registration Deadline',
    description: 'Online registration portal closes',
    date: registrationDeadline.value ? new Date(registrationDeadline.value).toLocaleDateString('en-GB', { day: '2-digit', month: '2-digit', year: 'numeric' }) : '01/05/2026',
    time: registrationDeadline.value ? new Date(registrationDeadline.value).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }) : '5:00 PM',
    location: 'Online',
    icon: 'app_registration',
    status: 'completed',
    badge: 'IMPORTANT',
    badgeClass: 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400'
  },
  {
    title: 'Gown Collection Period',
    description: 'Collect your graduation gown',
    date: gownCollectionStartDate.value ? 
      `${new Date(gownCollectionStartDate.value).toLocaleDateString('en-GB', { day: '2-digit', month: '2-digit', year: 'numeric' })} - ${new Date(gownCollectionEndDate.value).toLocaleDateString('en-GB', { day: '2-digit', month: '2-digit', year: 'numeric' })}` : 
      '20/05/2026 - 10/06/2026',
    time: gownCollectionStartDate.value ? 
      `${new Date(gownCollectionStartDate.value).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })} - ${new Date(gownCollectionEndDate.value).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })}` :
      '9 AM - 5 PM',
    location: gownCollectionLocation.value || 'Building A, Room 101',
    mapLink: gownCollectionMapLink.value,
    icon: 'checkroom',
    status: 'active',
    badge: 'ACTIVE',
    badgeClass: 'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400'
  },
  {
    title: 'Rehearsal Day',
    description: 'Mandatory rehearsal for all graduates',
    date: rehearsalDate.value ? new Date(rehearsalDate.value).toLocaleDateString('en-GB', { day: '2-digit', month: '2-digit', year: 'numeric' }) : 
          (ceremonyDate.value ? new Date(new Date(ceremonyDate.value).getTime() - 86400000).toLocaleDateString('en-GB', { day: '2-digit', month: '2-digit', year: 'numeric' }) : 'TBA'),
    time: rehearsalDate.value ? new Date(rehearsalDate.value).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }) : '2:00 PM',
    location: rehearsalLocation.value || 'Main Hall',
    mapLink: rehearsalMapLink.value,
    icon: 'groups',
    status: 'upcoming',
    badge: 'UPCOMING',
    badgeClass: 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400'
  },
  {
    title: 'Graduation Ceremony',
    description: 'The big day! Arrive 30 minutes early',
    date: ceremonyDate.value ? new Date(ceremonyDate.value).toLocaleDateString('en-GB', { day: '2-digit', month: '2-digit', year: 'numeric' }) : '13/03/2026',
    time: ceremonyDate.value ? new Date(ceremonyDate.value).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }) : '9:00 AM',
    location: ceremonyLocation.value || 'University Arena',
    mapLink: ceremonyMapLink.value,
    icon: 'school',
    status: 'upcoming',
    badge: 'UPCOMING',
    badgeClass: 'bg-indigo-100 text-indigo-700 dark:bg-indigo-900/30 dark:text-indigo-400'
  }
]);
</script>
