<template>
  <div class="p-3 bg-white/40 dark:bg-white/5 backdrop-blur-md border-t border-gray-200/50 dark:border-white/5 flex items-end gap-2">
    <!-- Action Icons -->
    <button type="button" @click="triggerImageUpload" class="p-2 text-[#003087] dark:text-blue-400 hover:bg-white/50 dark:hover:bg-white/10 rounded-full transition-colors flex-shrink-0 flex items-center justify-center cursor-pointer border-none bg-transparent">
      <div v-if="uploadingImage" class="w-5 h-5 border-2 border-[#003087] dark:border-blue-500 border-t-transparent rounded-full animate-spin"></div>
      <span v-else class="material-symbols-outlined text-[24px]">add_circle</span>
    </button>
    <button type="button" @click="triggerImageUpload" class="p-2 text-[#003087] dark:text-blue-400 hover:bg-white/50 dark:hover:bg-white/10 rounded-full transition-colors flex-shrink-0 flex items-center justify-center cursor-pointer border-none bg-transparent">
      <span class="material-symbols-outlined text-[24px]">image</span>
    </button>
    <button type="button" @click="handleEmojiClick('❤️')" class="p-2 text-[#003087] dark:text-blue-400 hover:bg-white/50 dark:hover:bg-white/10 rounded-full transition-colors flex-shrink-0 flex items-center justify-center cursor-pointer border-none bg-transparent hidden sm:flex">
      <span class="material-symbols-outlined text-[24px]">sticky_note_2</span>
    </button>

    <input type="file" ref="fileInputRef" accept="image/*" class="hidden" @change="handleImageSelected" />

    <form @submit.prevent="$emit('submit')" class="flex-1 relative flex items-center">
      <input
        :value="newMessage"
        @input="$emit('update:newMessage', $event.target.value)"
        type="text"
        :placeholder="$t('staff.chat_view.type_message')"
        @keydown="$emit('typing')"
        class="w-full pl-4 pr-10 py-2.5 bg-white/50 dark:bg-black/20 border-2 border-transparent rounded-full focus:bg-white dark:focus:bg-black/40 focus:border-[#003087] dark:focus:border-blue-500 focus:outline-none transition-colors text-sm dark:text-white placeholder-gray-500 backdrop-blur-sm"
      />
      <button type="button" @click="handleEmojiClick('😊')" class="absolute right-2 p-1.5 text-[#003087] dark:text-blue-400 rounded-full hover:bg-white/50 dark:hover:bg-white/10 transition-colors flex items-center justify-center cursor-pointer border-none bg-transparent">
        <span class="material-symbols-outlined text-[20px]">mood</span>
      </button>
    </form>
    
    <button
      @click="newMessage.trim() ? $emit('submit') : handleThumbUp()"
      class="p-2 text-[#003087] dark:text-blue-400 hover:bg-white/50 dark:hover:bg-white/10 rounded-full transition-colors flex-shrink-0 flex items-center justify-center cursor-pointer border-none bg-transparent"
    >
      <span v-if="newMessage.trim()" class="material-symbols-outlined text-[24px]">send</span>
      <span v-else class="material-symbols-outlined text-[24px]">thumb_up</span>
    </button>
  </div>
</template>

<script setup>
import { ref } from 'vue';
import { useI18n } from 'vue-i18n';
import Swal from 'sweetalert2';
import api from '@/services/api';

const { t } = useI18n();

const props = defineProps({
  newMessage: {
    type: String,
    required: true
  }
});

const emit = defineEmits(['submit', 'update:newMessage', 'typing', 'send-attachment']);

const fileInputRef = ref(null);
const uploadingImage = ref(false);

const handleThumbUp = () => {
  emit('update:newMessage', '👍');
  setTimeout(() => emit('submit'), 50);
};

const handleEmojiClick = (emoji) => {
  emit('update:newMessage', props.newMessage + emoji);
};

const triggerImageUpload = () => {
  fileInputRef.value.click();
};

const handleImageSelected = async (event) => {
  const file = event.target.files[0];
  if (!file) return;
  
  if (file.size > 10 * 1024 * 1024) {
    Swal.fire({ icon: 'error', title: t('common.error'), text: t('chat.file_too_large', 'File is too large (max 10MB)') });
    return;
  }

  uploadingImage.value = true;
  try {
    const formData = new FormData();
    formData.append('image', file);
    const res = await api.post('/upload/chat', formData, {
      headers: { 'Content-Type': 'multipart/form-data' }
    });
    if (res.data.success) {
      emit('send-attachment', { url: res.data.url, type: 'image' });
    }
  } catch(error) {
    console.error('Failed to upload image', error);
    Swal.fire({ icon: 'error', title: t('common.error'), text: t('chat.upload_failed', 'Failed to upload image') });
  } finally {
    uploadingImage.value = false;
    event.target.value = '';
  }
};
</script>
