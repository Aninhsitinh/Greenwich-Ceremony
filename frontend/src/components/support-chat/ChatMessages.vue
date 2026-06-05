<template>
  <div ref="messagesContainer" class="flex-1 overflow-y-auto p-4 space-y-4">
    <div v-if="loadingMessages" class="flex justify-center p-4">
      <div class="w-6 h-6 rounded-full border-2 border-[#003087] dark:border-blue-500 border-t-transparent animate-spin"></div>
    </div>
    
    <div
      v-else
      v-for="msg in messages"
      :key="msg.id"
      :class="['flex gap-3', msg.senderId === currentUserId ? 'flex-row-reverse' : 'flex-row']"
    >
      <!-- Avatar -->
      <div 
        class="w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 text-xs font-bold overflow-hidden"
        :class="msg.senderId === currentUserId ? 'bg-[#003087] dark:bg-blue-600 text-white shadow-sm' : 'bg-gray-200 dark:bg-gray-700 text-gray-600 dark:text-gray-300 shadow-sm'"
      >
        <!-- If it's me -->
        <template v-if="msg.senderId === currentUserId">
          <img 
            v-if="authStore.user?.profilePhoto" 
            :src="getFileUrl(authStore.user.profilePhoto)" 
            :alt="authStore.user?.fullName"
            class="w-full h-full object-cover"
          />
          <span v-else>
            {{ authStore.user?.fullName?.charAt(0).toUpperCase() || 'M' }}
          </span>
        </template>
        <!-- If it's the other user -->
        <template v-else>
          <img 
            v-if="msg.sender?.profilePhoto || msg.profilePhoto || selectedStudent?.profilePhoto" 
            :src="getFileUrl(msg.sender?.profilePhoto || msg.profilePhoto || selectedStudent?.profilePhoto)" 
            :alt="selectedStudent?.fullName"
            class="w-full h-full object-cover"
          />
          <span v-else>
            {{ msg.sender?.fullName?.charAt(0).toUpperCase() || (typeof msg.sender === 'string' ? msg.sender.charAt(0).toUpperCase() : '') || selectedStudent?.fullName?.charAt(0).toUpperCase() || 'U' }}
          </span>
        </template>
      </div>

      <!-- Bubble -->
      <div :class="['max-w-[70%]', msg.senderId === currentUserId ? 'items-end' : 'items-start']">
        <div
          :class="[
            'px-4 py-2 rounded-2xl flex flex-col gap-2 transition-opacity',
            msg.isSending ? 'opacity-70' : '',
            msg.senderId === currentUserId
              ? 'bg-gradient-to-r from-[#003087] to-[#0052CC] text-white rounded-br-none shadow-md'
              : 'bg-white/60 dark:bg-white/[0.03] backdrop-blur-md border border-gray-200/50 dark:border-white/5 text-gray-900 dark:text-white rounded-bl-none shadow-sm'
          ]"
        >
          <!-- Call History Messenger Style UI -->
          <template v-if="isCallMessage(msg)">
            <div class="flex items-center gap-3">
              <div 
                class="w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0"
                :class="[
                  msg.senderId === currentUserId ? 'bg-white/20' : 'bg-gray-100 dark:bg-gray-700',
                  getCallInfo(msg).isMissed ? (msg.senderId === currentUserId ? 'text-white' : 'text-red-500 bg-red-50 dark:bg-red-500/10') : ''
                ]"
              >
                <span class="material-symbols-outlined text-[20px]">{{ getCallInfo(msg).icon }}</span>
              </div>
              <div class="flex flex-col">
                <span class="font-semibold text-sm">
                  {{ getCallInfo(msg).title }}
                </span>
                <span class="text-xs" :class="msg.senderId === currentUserId ? 'text-white/80' : 'text-gray-500 dark:text-gray-400'">
                  {{ getCallInfo(msg).duration }}
                </span>
              </div>
            </div>
          </template>
          
          <template v-else>
            <template v-if="msg.attachments && msg.attachments.length > 0">
              <div v-for="(url, idx) in msg.attachments" :key="idx" class="rounded-xl overflow-hidden max-w-[200px] sm:max-w-[300px]">
                <img :src="getFileUrl(url)" class="w-full h-auto object-cover cursor-pointer hover:opacity-90 transition-opacity" @click="openLightbox(msg.attachments, idx)" />
              </div>
            </template>
            
            <p class="text-sm break-words whitespace-pre-wrap">{{ msg.text || msg.message }}</p>
          </template>
        </div>
        <p class="text-xs text-gray-400 mt-1 px-2 text-right flex items-center justify-end gap-1">
          {{ formatTime(msg.timestamp || msg.createdAt) }}
          <!-- Read Receipt -->
          <span v-if="msg.senderId === currentUserId && msg.isRead" class="text-[10px] text-blue-500 font-medium ml-1 flex items-center">
            <span class="material-symbols-outlined text-[12px] leading-none">done_all</span>
          </span>
          <span v-else-if="msg.senderId === currentUserId" class="text-[10px] text-gray-400 font-medium ml-1 flex items-center">
            <span class="material-symbols-outlined text-[12px] leading-none">check</span>
          </span>
        </p>
      </div>
    </div>
    
    <div v-if="isTyping" class="flex gap-3">
       <div class="w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 text-xs font-bold overflow-hidden bg-gray-200 dark:bg-gray-700 text-gray-600 dark:text-gray-300">
         <img 
           v-if="selectedStudent?.profilePhoto" 
           :src="getFileUrl(selectedStudent.profilePhoto)" 
           :alt="selectedStudent?.fullName"
           class="w-full h-full object-cover"
         />
         <span v-else>
           {{ selectedStudent?.fullName?.charAt(0).toUpperCase() }}
         </span>
       </div>
       <div class="bg-white/60 dark:bg-white/[0.03] backdrop-blur-md border border-gray-200/50 dark:border-white/5 px-4 py-3 rounded-2xl rounded-bl-none shadow-sm">
         <div class="flex gap-1">
           <div class="w-1.5 h-1.5 bg-gray-400 rounded-full animate-bounce" style="animation-delay: 0ms"></div>
           <div class="w-1.5 h-1.5 bg-gray-400 rounded-full animate-bounce" style="animation-delay: 150ms"></div>
           <div class="w-1.5 h-1.5 bg-gray-400 rounded-full animate-bounce" style="animation-delay: 300ms"></div>
         </div>
       </div>
    </div>

    <!-- Image Lightbox Modal with Carousel -->
    <Teleport to="body">
      <div v-if="lightboxState.show" class="fixed inset-0 bg-black/80 z-[9999] flex items-center justify-center p-4 backdrop-blur-xl" @click="closeLightbox">
        <button @click.stop="closeLightbox" class="absolute top-4 right-4 w-10 h-10 bg-white/10 hover:bg-white/20 text-white rounded-full flex items-center justify-center transition-colors border border-white/20 z-20 cursor-pointer">
          <span class="material-symbols-outlined text-2xl">close</span>
        </button>

        <!-- Carousel Prev Button -->
        <button v-if="lightboxState.images.length > 1" @click.stop="prevImage" class="absolute left-4 top-1/2 -translate-y-1/2 w-12 h-12 bg-white/10 hover:bg-white/30 text-white rounded-full flex items-center justify-center transition-all border border-white/20 z-20 cursor-pointer backdrop-blur-lg">
          <span class="material-symbols-outlined text-3xl">chevron_left</span>
        </button>

        <img :src="getFileUrl(lightboxState.images[lightboxState.currentIndex])" class="max-w-full max-h-[95vh] object-contain rounded-lg shadow-2xl select-none relative z-10" @click.stop />

        <!-- Carousel Next Button -->
        <button v-if="lightboxState.images.length > 1" @click.stop="nextImage" class="absolute right-4 top-1/2 -translate-y-1/2 w-12 h-12 bg-white/10 hover:bg-white/30 text-white rounded-full flex items-center justify-center transition-all border border-white/20 z-20 cursor-pointer backdrop-blur-lg">
          <span class="material-symbols-outlined text-3xl">chevron_right</span>
        </button>
        
        <!-- Counter -->
        <div v-if="lightboxState.images.length > 1" class="absolute bottom-6 left-1/2 -translate-x-1/2 bg-black/60 text-white text-sm font-bold px-5 py-2 rounded-full backdrop-blur-md border border-white/10 z-20 shadow-lg">
          {{ lightboxState.currentIndex + 1 }} / {{ lightboxState.images.length }}
        </div>
      </div>
    </Teleport>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue';
import { getFileUrl } from '@/services/api';
import { useAuthStore } from '@/stores/auth';

const props = defineProps({
  messages: {
    type: Array,
    required: true
  },
  loadingMessages: {
    type: Boolean,
    default: false
  },
  selectedStudent: {
    type: Object,
    default: null
  },
  isTyping: {
    type: Boolean,
    default: false
  },
  formatTime: {
    type: Function,
    required: true
  }
});

const authStore = useAuthStore();
const currentUserId = computed(() => authStore.user?.id);
const messagesContainer = ref(null);

const lightboxState = ref({
  images: [],
  currentIndex: 0,
  show: false
});

const openLightbox = (images, index = 0) => {
  lightboxState.value = {
    images,
    currentIndex: index,
    show: true
  };
};

const closeLightbox = () => {
  lightboxState.value.show = false;
};

const nextImage = () => {
  if (lightboxState.value.currentIndex < lightboxState.value.images.length - 1) {
    lightboxState.value.currentIndex++;
  } else {
    lightboxState.value.currentIndex = 0;
  }
};

const prevImage = () => {
  if (lightboxState.value.currentIndex > 0) {
    lightboxState.value.currentIndex--;
  } else {
    lightboxState.value.currentIndex = lightboxState.value.images.length - 1;
  }
};

defineExpose({
  messagesContainer
});

const isCallMessage = (msg) => {
  const text = msg.text || msg.message;
  return text && (text.startsWith('📞 Audio Call') || text.startsWith('📹 Video Call'));
};

const getCallInfo = (msg) => {
  const text = msg.text || msg.message;
  const isVideo = text.startsWith('📹');
  const durationMatch = text.split(' - ');
  const durationStr = durationMatch.length > 1 ? durationMatch[1] : '';
  const isMissed = durationStr === 'Missed';
  
  return {
    isVideo,
    isMissed,
    duration: durationStr === 'Missed' ? 'Missed' : durationStr,
    title: isVideo ? 'Video Call' : 'Audio Call',
    icon: isVideo ? 'videocam' : 'call'
  };
};
</script>

<style scoped>
@keyframes bounce {
    0%, 80%, 100% { transform: translateY(0); }
    40% { transform: translateY(-4px); }
}
.animate-bounce {
    animation: bounce 1.4s infinite;
}
</style>
