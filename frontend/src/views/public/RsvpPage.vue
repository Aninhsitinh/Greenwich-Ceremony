<template>
  <div class="min-h-screen bg-gradient-to-br from-slate-900 via-blue-950 to-emerald-950 flex items-center justify-center p-4">
    <!-- Loading -->
    <div v-if="loading" class="text-center">
      <div class="w-12 h-12 border-4 border-white/20 border-t-white rounded-full animate-spin mx-auto mb-4"></div>
      <p class="text-white/70">Đang xử lý...</p>
    </div>

    <!-- Result Card -->
    <div v-else class="w-full max-w-md">
      <!-- Header Logo -->
      <div class="text-center mb-8">
        <div class="w-20 h-20 bg-white/10 backdrop-blur-sm rounded-full flex items-center justify-center mx-auto mb-4 ring-2 ring-white/20">
          <span class="text-4xl">🎓</span>
        </div>
        <h1 class="text-white text-xl font-bold">Greenwich Vietnam Graduation</h1>
        <p class="text-white/60 text-sm">Lễ Tốt Nghiệp 2026</p>
      </div>

      <!-- Already responded -->
      <div v-if="alreadyResponded"
        class="bg-white/10 backdrop-blur-sm border border-white/20 rounded-2xl p-8 text-center">
        <span class="text-4xl mb-4 block">{{ previousStatus === 'confirmed' ? '✅' : '💛' }}</span>
        <h2 class="text-white text-xl font-bold mb-2">Đã ghi nhận!</h2>
        <p class="text-white/70">
          Xin chào <strong class="text-white">{{ guestName }}</strong>, bạn đã xác nhận
          <strong :class="previousStatus === 'confirmed' ? 'text-green-400' : 'text-yellow-400'">
            {{ previousStatus === 'confirmed' ? 'tham dự' : 'không thể tham dự' }}
          </strong>
          trước đó.
        </p>
      </div>

      <!-- RSVP Success -->
      <div v-else-if="rsvpDone"
        class="bg-white/10 backdrop-blur-sm border border-white/20 rounded-2xl p-8 text-center">
        <span class="text-5xl mb-4 block">{{ rsvpStatus === 'confirmed' ? '🎉' : '💛' }}</span>
        <h2 class="text-white text-2xl font-black mb-2">
          {{ rsvpStatus === 'confirmed' ? 'Tuyệt vời!' : 'Đã ghi nhận!' }}
        </h2>
        <p class="text-white/80 mb-6">
          <template v-if="rsvpStatus === 'confirmed'">
            Xin chào <strong class="text-white">{{ guestName }}</strong>, chúng tôi rất vui khi được đón bạn tại lễ tốt nghiệp!
          </template>
          <template v-else>
            Xin chào <strong class="text-white">{{ guestName }}</strong>, cảm ơn bạn đã thông báo. Chúc bạn mọi điều tốt đẹp!
          </template>
        </p>

        <a v-if="rsvpStatus === 'confirmed'"
          :href="calendarUrl"
          class="inline-flex items-center gap-2 bg-white/20 hover:bg-white/30 text-white px-6 py-3 rounded-full font-semibold text-sm transition-all mb-4 border border-white/30">
          📆 Thêm vào Lịch điện thoại (.ics)
        </a>
      </div>

      <!-- Error -->
      <div v-else-if="error"
        class="bg-red-500/20 border border-red-400/30 rounded-2xl p-8 text-center">
        <span class="text-4xl mb-4 block">❌</span>
        <h2 class="text-white text-xl font-bold mb-2">Không tìm thấy lời mời</h2>
        <p class="text-white/70">{{ error }}</p>
      </div>

      <!-- Footer -->
      <div class="text-center mt-8">
        <p class="text-white/40 text-xs">
          Đại học Greenwich Vietnam · 20 Cộng Hòa, Tân Bình, TP.HCM
        </p>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import { useRoute } from 'vue-router';
import axios from 'axios';

const route = useRoute();
const loading = ref(true);
const rsvpDone = ref(false);
const alreadyResponded = ref(false);
const error = ref('');
const rsvpStatus = ref('');
const guestName = ref('');
const previousStatus = ref('');

const API_BASE = import.meta.env.VITE_API_URL || (import.meta.env.DEV ? 'http://localhost:5000/api' : 'https://stitch-ceremony-api.onrender.com/api');
const BACKEND_URL = import.meta.env.VITE_BACKEND_URL || (import.meta.env.DEV ? 'http://localhost:5000' : 'https://stitch-ceremony-api.onrender.com');
const calendarUrl = `${BACKEND_URL}/api/invitations/calendar.ics`;

onMounted(async () => {
  const token = route.params.token;
  const status = route.query.status;

  if (!token || !['confirmed', 'declined'].includes(status)) {
    error.value = 'Link mời không hợp lệ.';
    loading.value = false;
    return;
  }

  try {
    const res = await axios.get(`${API_BASE}/invitations/rsvp/${token}?status=${status}`);
    if (res.data.success) {
      guestName.value = res.data.data.guestName;
      // If backend says already responded
      if (res.data.message?.includes('already responded')) {
        alreadyResponded.value = true;
        previousStatus.value = res.data.data.rsvpStatus;
      } else {
        rsvpDone.value = true;
        rsvpStatus.value = status;
      }
    }
  } catch (err) {
    error.value = err.response?.data?.message || 'Link không hợp lệ hoặc đã hết hạn.';
  } finally {
    loading.value = false;
  }
});
</script>
