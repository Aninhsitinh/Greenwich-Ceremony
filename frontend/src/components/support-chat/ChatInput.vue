<template>
  <div class="p-3 bg-white dark:bg-gray-800 border-t border-gray-200 dark:border-gray-700 flex items-end gap-2">
    <!-- Action Icons -->
    <button type="button" @click="triggerImageUpload" class="p-2 text-primary hover:bg-gray-100 dark:hover:bg-gray-700 rounded-full transition-colors flex-shrink-0 flex items-center justify-center cursor-pointer border-none bg-transparent">
      <div v-if="uploadingImage" class="w-5 h-5 border-2 border-primary border-t-transparent rounded-full animate-spin"></div>
      <span v-else class="material-symbols-outlined text-[24px]">add_circle</span>
    </button>
    <button type="button" @click="triggerImageUpload" class="p-2 text-primary hover:bg-gray-100 dark:hover:bg-gray-700 rounded-full transition-colors flex-shrink-0 flex items-center justify-center cursor-pointer border-none bg-transparent">
      <span class="material-symbols-outlined text-[24px]">image</span>
    </button>
    <button type="button" @click="handleEmojiClick('❤️')" class="p-2 text-primary hover:bg-gray-100 dark:hover:bg-gray-700 rounded-full transition-colors flex-shrink-0 flex items-center justify-center cursor-pointer border-none bg-transparent hidden sm:flex">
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
        class="w-full pl-4 pr-10 py-2.5 bg-gray-100 dark:bg-gray-700 border-transparent rounded-full focus:bg-gray-100 dark:focus:bg-gray-600 focus:outline-none transition-colors text-sm dark:text-white placeholder-gray-500"
      />
      <button type="button" @click="handleEmojiClick('😊')" class="absolute right-2 p-1.5 text-primary rounded-full hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors flex items-center justify-center cursor-pointer border-none bg-transparent">
        <span class="material-symbols-outlined text-[20px]">mood</span>
      </button>
    </form>
    
    <button
      @click="newMessage.trim() ? $emit('submit') : handleThumbUp()"
      class="p-2 text-primary hover:bg-gray-100 dark:hover:bg-gray-700 rounded-full transition-colors flex-shrink-0 flex items-center justify-center cursor-pointer border-none bg-transparent"
    >
      <span v-if="newMessage.trim()" class="material-symbols-outlined text-[24px]">send</span>
      <span v-else class="material-symbols-outlined text-[24px]">thumb_up</span>
    </button>
  </div>
</template>

<script setup>
import { ref } from 'vue';
import api from '@/services/api';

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
    alert('File is too large (max 10MB)');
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
    alert('Failed to upload image');
  } finally {
    uploadingImage.value = false;
    event.target.value = '';
  }
};
</script>
