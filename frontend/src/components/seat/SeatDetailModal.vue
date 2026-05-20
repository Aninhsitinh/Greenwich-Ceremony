<template>
  <Transition name="modal">
    <div v-if="selectedSeat" class="fixed inset-0 z-50 flex items-center justify-center p-4" @click.self="$emit('close')">
      <div class="absolute inset-0 bg-black/50 backdrop-blur-sm"></div>
      <div class="relative w-full max-w-md bg-white dark:bg-gray-800 rounded-3xl shadow-2xl overflow-hidden">
        <!-- Header -->
        <div class="px-6 pt-6 pb-4 border-b border-gray-100 dark:border-gray-700 flex items-center justify-between">
          <div>
            <h3 class="text-lg font-black text-gray-900 dark:text-white">Seat {{ selectedSeat.id }}</h3>
            <p class="text-xs text-gray-500 mt-0.5">
              <span :class="selectedSeat.isParentZone ? 'text-purple-600 font-semibold' : 'text-indigo-600 font-semibold'">
                {{ selectedSeat.isParentZone ? '🟣 Parent Zone' : '🔵 Student Zone' }}
              </span>
              · {{ selectedSeat.booking ? 'Occupied' : 'Available' }}
            </p>
          </div>
          <button @click="$emit('close')" class="p-2 rounded-xl hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors">
            <span class="material-symbols-outlined text-gray-500">close</span>
          </button>
        </div>

        <!-- Content -->
        <div class="px-6 py-5">
          <!-- Available seat -->
          <div v-if="!selectedSeat.booking" class="text-center py-6">
            <div class="w-16 h-16 rounded-2xl bg-emerald-50 dark:bg-emerald-950/30 flex items-center justify-center mx-auto mb-3">
              <span class="material-symbols-outlined text-emerald-500 text-3xl">event_seat</span>
            </div>
            <p class="font-bold text-gray-700 dark:text-gray-300">This seat is available</p>
            <p class="text-xs text-gray-500 mt-1 mb-6">
              {{ selectedSeat.isParentZone ? 'Parent zone — drag a booking here or assign manually' : 'Student zone — click assign to seat a student' }}
            </p>
            
            <button 
              @click="$emit('assign', selectedSeat)"
              class="px-5 py-2.5 bg-emerald-500 hover:bg-emerald-600 active:scale-95 text-white text-xs font-bold rounded-xl transition-all shadow-md flex items-center gap-2 mx-auto"
            >
              <span class="material-symbols-outlined text-sm">person_add</span>
              Assign Student Here
            </button>
          </div>

          <!-- Occupied seat: Student -->
          <div v-else-if="selectedSeat.booking?.seatType === 'student'" class="space-y-4">
            <div class="p-4 rounded-2xl bg-indigo-50 dark:bg-indigo-900/20 border border-indigo-100 dark:border-indigo-800/30">
              <p class="text-xs font-bold text-indigo-500 uppercase tracking-wider mb-2">Student Info</p>
              <p class="font-black text-gray-900 dark:text-white text-lg">{{ selectedSeat.booking.occupant }}</p>
              <p v-if="selectedSeat.booking.studentId" class="text-sm text-gray-600 dark:text-gray-400 mt-0.5">ID: {{ selectedSeat.booking.studentId }}</p>
              <p v-if="selectedSeat.booking.major" class="text-sm text-gray-600 dark:text-gray-400">Major: {{ selectedSeat.booking.major }}</p>
            </div>
            <div v-if="selectedSeat.booking.parentName" class="p-4 rounded-2xl bg-purple-50 dark:bg-purple-900/20 border border-purple-100 dark:border-purple-800/30">
              <p class="text-xs font-bold text-purple-500 uppercase tracking-wider mb-2">Parent 1</p>
              <p class="font-bold text-gray-900 dark:text-white">{{ selectedSeat.booking.parentName }}</p>
              <p v-if="selectedSeat.booking.parentRelation" class="text-sm text-gray-500 capitalize">{{ selectedSeat.booking.parentRelation }}</p>
            </div>
            <div v-if="selectedSeat.booking.parentName2" class="p-4 rounded-2xl bg-violet-50 dark:bg-violet-900/20 border border-violet-100 dark:border-violet-800/30">
              <p class="text-xs font-bold text-violet-500 uppercase tracking-wider mb-2">Parent 2</p>
              <p class="font-bold text-gray-900 dark:text-white">{{ selectedSeat.booking.parentName2 }}</p>
              <p v-if="selectedSeat.booking.parentRelation2" class="text-sm text-gray-500 capitalize">{{ selectedSeat.booking.parentRelation2 }}</p>
            </div>
          </div>

          <!-- Occupied seat: Parent -->
          <div v-else-if="selectedSeat.booking?.seatType === 'guest'" class="space-y-4">
            <div class="p-4 rounded-2xl bg-purple-50 dark:bg-purple-900/20 border border-purple-100 dark:border-purple-800/30">
              <p class="text-xs font-bold text-purple-500 uppercase tracking-wider mb-2">Parent / Guest</p>
              <p class="font-black text-gray-900 dark:text-white text-lg">{{ selectedSeat.booking.parentName || selectedSeat.booking.occupant }}</p>
              <p v-if="selectedSeat.booking.parentRelation" class="text-sm text-gray-500 capitalize">{{ selectedSeat.booking.parentRelation }}</p>
              <p class="text-xs text-gray-400 mt-1">Student: {{ selectedSeat.booking.studentName || selectedSeat.booking.user?.fullName || 'N/A' }}</p>
            </div>
            <p class="text-xs text-gray-400 text-center">💡 Drag this seat to reassign the parent's position</p>
          </div>
        </div>

        <div class="px-6 pb-6">
          <button @click="$emit('close')" class="w-full py-2.5 rounded-xl border border-gray-200 dark:border-gray-600 text-gray-700 dark:text-gray-300 font-semibold hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors text-sm">Close</button>
        </div>
      </div>
    </div>
  </Transition>
</template>

<script setup>
defineProps({
  selectedSeat: {
    type: Object,
    default: null
  }
});

defineEmits(['close', 'assign']);
</script>

<style scoped>
.modal-enter-active, .modal-leave-active { transition: opacity 0.2s ease; }
.modal-enter-from, .modal-leave-to { opacity: 0; }
</style>
