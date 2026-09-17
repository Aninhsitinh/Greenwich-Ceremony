<template>
  <ResponsiveLayout :navigation="navigation" :bottom-navigation="bottomNavigation" page-title="Seat Map Builder">
    <div class="w-full max-w-7xl mx-auto px-4 py-6 space-y-6">
    <!-- Header -->
    <div class="flex items-center justify-between">
      <div>
        <h1 class="text-2xl font-bold text-gray-900 dark:text-white">Seat Map Builder</h1>
        <div class="flex items-center gap-2 mt-1">
          <p class="text-sm text-gray-500">Design and configure the seating layout for the ceremony.</p>
          <span class="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-bold bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300 border border-blue-200 dark:border-blue-800">
            <span class="material-symbols-outlined text-[14px]">location_on</span>
            Cơ sở {{ currentCampus }}
          </span>
        </div>
      </div>
      <div class="flex items-center gap-3">
        <button @click="restoreDefaultConfig" class="px-4 py-2 border border-red-200 dark:border-red-900 bg-red-50 dark:bg-red-900/20 rounded-xl text-red-600 dark:text-red-400 font-medium hover:bg-red-100 dark:hover:bg-red-900/40 transition-colors">
          Restore Default Layout
        </button>
        <button @click="resetConfig" class="px-4 py-2 border border-gray-200 dark:border-gray-700 rounded-xl text-gray-700 dark:text-gray-300 font-medium hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors">
          Reset Unsaved
        </button>
        <button @click="saveConfig" :disabled="saving" class="px-5 py-2 bg-gradient-to-r from-blue-600 to-indigo-600 text-white font-bold rounded-xl hover:shadow-lg hover:opacity-90 transition-all disabled:opacity-50 flex items-center gap-2">
          <span v-if="saving" class="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></span>
          <span>Save Layout</span>
        </button>
      </div>
    </div>

    <!-- Main Content -->
    <div class="grid grid-cols-1 lg:grid-cols-4 gap-6">
      
      <!-- Editor Sidebar -->
      <div class="lg:col-span-1 space-y-4">
        <div class="bg-white dark:bg-[#1a1b1e] rounded-2xl border border-gray-100 dark:border-gray-800 p-5 shadow-sm">
          <div class="flex items-center justify-between mb-4">
            <h2 class="font-bold text-gray-900 dark:text-white flex items-center gap-2">
              <span class="material-symbols-outlined text-blue-500">grid_view</span>
              Zones / Blocks
            </h2>
            <button @click="addNewSection" class="p-1.5 bg-blue-50 text-blue-600 rounded-lg hover:bg-blue-100 transition-colors" title="Add new block">
              <span class="material-symbols-outlined text-sm">add</span>
            </button>
          </div>
          
          <div v-if="loading" class="flex justify-center py-8">
            <div class="w-8 h-8 border-3 border-blue-500/20 border-t-blue-500 rounded-full animate-spin"></div>
          </div>

          <div v-else class="space-y-3 max-h-[600px] overflow-y-auto pr-2">
            <div v-for="(section, index) in config" :key="section.id + index" 
                 class="border border-gray-200 dark:border-gray-700 rounded-xl p-3 cursor-pointer transition-all"
                 :class="{ 'ring-2 ring-blue-500 bg-blue-50 dark:bg-blue-900/10': selectedIndex === index, 'hover:border-blue-300': selectedIndex !== index }"
                 @click="selectedIndex = index">
              <div class="flex items-center justify-between">
                <div>
                  <div class="font-bold text-sm text-gray-900 dark:text-white">{{ section.id }} - {{ section.name }}</div>
                  <div class="text-xs text-gray-500">{{ section.columns }}x{{ section.rows }} • {{ section.type }}</div>
                </div>
                <button @click.stop="removeSection(index)" class="text-gray-400 hover:text-red-500 transition-colors">
                  <span class="material-symbols-outlined text-sm">delete</span>
                </button>
              </div>
            </div>
            
            <div v-if="config.length === 0" class="text-center py-6 text-gray-500 text-sm">
              No zones added yet.
            </div>
          </div>
        </div>
      </div>

      <!-- Preview & Edit Area -->
      <div class="lg:col-span-3 space-y-6">
        
        <!-- Edit Form for Selected Section -->
        <div v-if="selectedSection" class="bg-white dark:bg-[#1a1b1e] rounded-2xl border border-gray-100 dark:border-gray-800 p-6 shadow-sm animate-fade-in">
          <h3 class="font-bold text-lg mb-4 text-gray-900 dark:text-white border-b border-gray-100 dark:border-gray-800 pb-3">Edit Block Configuration</h3>
          <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
            <div>
              <label class="block text-xs font-medium text-gray-500 dark:text-gray-400 mb-1">Block ID (Unique)</label>
              <input v-model="selectedSection.id" type="text" class="w-full px-3 py-2 bg-gray-50 dark:bg-black/50 border border-gray-200 dark:border-gray-700 rounded-lg focus:ring-2 focus:ring-blue-500/20 text-sm text-gray-900 dark:text-white">
            </div>
            <div>
              <label class="block text-xs font-medium text-gray-500 dark:text-gray-400 mb-1">Display Name</label>
              <input v-model="selectedSection.name" type="text" class="w-full px-3 py-2 bg-gray-50 dark:bg-black/50 border border-gray-200 dark:border-gray-700 rounded-lg focus:ring-2 focus:ring-blue-500/20 text-sm text-gray-900 dark:text-white">
            </div>
            <div>
              <label class="block text-xs font-medium text-gray-500 dark:text-gray-400 mb-1">Columns</label>
              <input v-model.number="selectedSection.columns" type="number" min="1" max="50" class="w-full px-3 py-2 bg-gray-50 dark:bg-black/50 border border-gray-200 dark:border-gray-700 rounded-lg focus:ring-2 focus:ring-blue-500/20 text-sm text-gray-900 dark:text-white">
            </div>
            <div>
              <label class="block text-xs font-medium text-gray-500 dark:text-gray-400 mb-1">Rows</label>
              <input v-model.number="selectedSection.rows" type="number" min="1" max="50" class="w-full px-3 py-2 bg-gray-50 dark:bg-black/50 border border-gray-200 dark:border-gray-700 rounded-lg focus:ring-2 focus:ring-blue-500/20 text-sm text-gray-900 dark:text-white">
            </div>
            <div>
              <label class="block text-xs font-medium text-gray-500 dark:text-gray-400 mb-1">Audience Type</label>
              <select v-model="selectedSection.type" class="w-full px-3 py-2 bg-gray-50 dark:bg-black/50 border border-gray-200 dark:border-gray-700 rounded-lg focus:ring-2 focus:ring-blue-500/20 text-sm text-gray-900 dark:text-white">
                <option value="student">Student</option>
                <option value="guest">Guest</option>
                <option value="vip">VIP</option>
              </select>
            </div>
          </div>
        </div>
        
        <div v-else class="bg-blue-50 dark:bg-blue-900/20 rounded-2xl p-6 text-center text-blue-600 dark:text-blue-400 border border-blue-100 dark:border-blue-900/50">
          Select a block from the left or add a new one to start configuring.
        </div>

        <!-- Visual Preview -->
        <div v-if="selectedSection" class="bg-white dark:bg-[#1a1b1e] rounded-2xl border border-gray-100 dark:border-gray-800 p-6 shadow-sm overflow-x-auto">
          <div class="flex items-center justify-between mb-6">
            <div>
              <h3 class="font-bold text-gray-900 dark:text-white flex items-center gap-2">
                <span class="material-symbols-outlined text-green-500">visibility</span>
                Live Preview (Interactive)
              </h3>
              <p class="text-[10px] text-gray-500 mt-1">Click on a seat to toggle it as a gap/empty space to create custom shapes.</p>
            </div>
            <span class="text-xs font-mono bg-gray-100 dark:bg-gray-800 px-2 py-1 rounded text-gray-600 dark:text-gray-300">
              Total Seats: {{ (selectedSection.columns * selectedSection.rows) - (selectedSection.gapSeats?.length || 0) }}
            </span>
          </div>

          <div class="flex flex-col items-center gap-1 min-w-max p-4 bg-gray-50 dark:bg-black/30 rounded-xl">
            <!-- Stage indicator -->
            <div class="w-full max-w-lg h-8 bg-gray-300 dark:bg-gray-700 rounded-t-[100px] flex items-center justify-center text-xs font-bold text-gray-600 dark:text-gray-300 mb-8 uppercase tracking-widest">
              Stage Direction
            </div>

            <div v-for="r in selectedSection.rows" :key="r" class="flex gap-1 items-center">
              <div class="w-6 text-right text-[10px] font-bold text-gray-400 mr-2">{{ String.fromCharCode(64 + r) }}</div>
              <div v-for="c in selectedSection.columns" :key="c" 
                   @click="toggleGapSeat(selectedSection.id + '-' + String.fromCharCode(64 + r) + c)"
                   class="w-6 h-6 sm:w-8 sm:h-8 rounded flex items-center justify-center text-[8px] sm:text-[10px] font-bold transition-all border border-transparent cursor-pointer hover:scale-110"
                   :class="getPreviewSeatClass(selectedSection, selectedSection.id + '-' + String.fromCharCode(64 + r) + c)">
                {{ c }}
              </div>
            </div>
          </div>
        </div>

      </div>
    </div>
  </div>
  </ResponsiveLayout>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue';
import ResponsiveLayout from '@/components/common/ResponsiveLayout.vue';
import { useAdminNavigation } from '@/composables/admin/useAdminNavigation';
import { useAuthStore } from '@/stores/auth';
import { useToast } from 'vue-toastification';
import { useConfirmDialog } from '@/composables/common/useConfirmDialog';
import api from '@/services/api';
import { DEFAULT_VENUE_LAYOUT } from '@/utils/seatLayout';

const { navigation, bottomNavigation } = useAdminNavigation();
const authStore = useAuthStore();
const currentCampus = computed(() => authStore.user?.campus || 'HCM');

const toast = useToast();
const { confirm } = useConfirmDialog();

const loading = ref(true);
const saving = ref(false);
const config = ref([]);
const selectedIndex = ref(-1);

const selectedSection = computed(() => {
  if (selectedIndex.value >= 0 && selectedIndex.value < config.value.length) {
    return config.value[selectedIndex.value];
  }
  return null;
});

const loadConfig = async () => {
  loading.value = true;
  try {
    const res = await api.get(`/settings/${currentCampus.value}`);
    if (res.data.success && res.data.data.seatMapConfig) {
      // Clone the array to avoid reactive mutations
      config.value = JSON.parse(JSON.stringify(res.data.data.seatMapConfig));
      if (config.value.length > 0) {
        selectedIndex.value = 0;
      }
    }
  } catch (error) {
    console.error('Failed to load seat map config:', error);
    toast.error('Failed to load seat map configuration');
  } finally {
    loading.value = false;
  }
};

const saveConfig = async () => {
  saving.value = true;
  try {
    // Basic validation
    for (const section of config.value) {
      if (!section.id || !section.name || section.columns < 1 || section.rows < 1) {
        toast.error('Please ensure all blocks have valid IDs, names, and dimensions > 0.');
        saving.value = false;
        return;
      }
    }

    const payload = {
      seatMapConfig: config.value
    };
    await api.put(`/settings/${currentCampus.value}`, payload);
    toast.success(`Cấu hình sơ đồ chỗ ngồi cơ sở ${currentCampus.value} đã lưu thành công!`);
  } catch (error) {
    console.error('Failed to save config:', error);
    toast.error('Failed to save configuration');
  } finally {
    saving.value = false;
  }
};

const addNewSection = () => {
  const newId = `B${config.value.length + 1}`;
  config.value.push({
    id: newId,
    name: `Block ${config.value.length + 1}`,
    columns: 10,
    rows: 10,
    type: 'guest',
    gapSeats: []
  });
  selectedIndex.value = config.value.length - 1;
};

const toggleGapSeat = (seatId) => {
  if (!selectedSection.value) return;
  if (!selectedSection.value.gapSeats) {
    selectedSection.value.gapSeats = [];
  }
  const index = selectedSection.value.gapSeats.indexOf(seatId);
  if (index === -1) {
    selectedSection.value.gapSeats.push(seatId);
  } else {
    selectedSection.value.gapSeats.splice(index, 1);
  }
};

const getPreviewSeatClass = (section, seatId) => {
  const isGap = section.gapSeats && section.gapSeats.includes(seatId);
  if (isGap) {
    return 'bg-gray-200 text-transparent dark:bg-gray-800 opacity-30 shadow-[inset_0_2px_4px_rgba(0,0,0,0.1)]';
  }
  if (section.type === 'student') return 'bg-indigo-100 text-indigo-700 dark:bg-indigo-900/40 dark:text-indigo-300 shadow-sm';
  if (section.type === 'vip') return 'bg-amber-100 text-amber-700 dark:bg-amber-900/40 dark:text-amber-300 shadow-sm';
  return 'bg-blue-100 text-blue-700 dark:bg-blue-900/40 dark:text-blue-300 shadow-sm';
};

const removeSection = async (index) => {
  const confirmed = await confirm({
    title: 'Delete Block?',
    message: 'Are you sure you want to remove this block from the seat map? This might affect existing bookings.',
    confirmLabel: 'Delete',
    variant: 'danger'
  });

  if (confirmed) {
    config.value.splice(index, 1);
    if (selectedIndex.value === index) {
      selectedIndex.value = config.value.length > 0 ? 0 : -1;
    } else if (selectedIndex.value > index) {
      selectedIndex.value--;
    }
  }
};

const resetConfig = async () => {
  const confirmed = await confirm({
    title: 'Reset Configuration?',
    message: 'This will discard your unsaved changes and reload the last saved layout.',
    confirmLabel: 'Reset',
    variant: 'warning'
  });
  if (confirmed) {
    await loadConfig();
  }
};

const restoreDefaultConfig = async () => {
  const confirmed = await confirm({
    title: 'Restore Default Layout?',
    message: 'This will replace your entire configuration with the original 6-block layout. You still need to click "Save Layout" to confirm this change.',
    confirmLabel: 'Restore Default',
    variant: 'danger'
  });
  if (confirmed) {
    config.value = JSON.parse(JSON.stringify(DEFAULT_VENUE_LAYOUT));
    selectedIndex.value = 0;
    toast.success('Restored to default layout. Click Save Layout to apply.');
  }
};

onMounted(() => {
  loadConfig();
});
</script>

<style scoped>
.animate-fade-in {
  animation: fadeIn 0.3s ease-out;
}
@keyframes fadeIn {
  from { opacity: 0; transform: translateY(5px); }
  to { opacity: 1; transform: translateY(0); }
}
</style>
