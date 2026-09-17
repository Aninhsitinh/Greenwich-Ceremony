<template>
  <ResponsiveLayout :navigation="navigation" :bottom-navigation="bottomNavigation" page-title="Gown Configuration">
    <div class="w-full max-w-7xl mx-auto px-4 py-6 space-y-6">
    <!-- Header -->
    <div class="flex items-center justify-between">
      <div>
        <h1 class="text-2xl font-bold text-gray-900 dark:text-white">Gown Configuration</h1>
        <div class="flex items-center gap-2 mt-1">
          <p class="text-sm text-gray-500">Configure available gown sizes and collection items checklist.</p>
          <span class="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-bold bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300 border border-blue-200 dark:border-blue-800">
            <span class="material-symbols-outlined text-[14px]">location_on</span>
            Cơ sở {{ currentCampus }}
          </span>
        </div>
      </div>
      <div class="flex items-center gap-3">
        <button @click="loadConfig" class="px-4 py-2 border border-gray-200 dark:border-gray-700 rounded-xl text-gray-700 dark:text-gray-300 font-medium hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors">
          Reset
        </button>
        <button @click="saveConfig" :disabled="saving" class="px-5 py-2 bg-gradient-to-r from-blue-600 to-indigo-600 text-white font-bold rounded-xl hover:shadow-lg hover:opacity-90 transition-all disabled:opacity-50 flex items-center gap-2">
          <span v-if="saving" class="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></span>
          <span>Save Configuration</span>
        </button>
      </div>
    </div>

    <!-- Main Content -->
    <div v-if="loading" class="flex justify-center py-20">
      <div class="w-12 h-12 border-4 border-blue-500/20 border-t-blue-500 rounded-full animate-spin"></div>
    </div>

    <div v-else class="grid grid-cols-1 lg:grid-cols-2 gap-8">
      
      <!-- Gown Sizes Builder -->
      <div class="bg-white dark:bg-[#1a1b1e] rounded-2xl border border-gray-100 dark:border-gray-800 p-6 shadow-sm">
        <div class="flex items-center justify-between mb-6">
          <h2 class="text-lg font-bold text-gray-900 dark:text-white flex items-center gap-2">
            <span class="material-symbols-outlined text-purple-500">format_size</span>
            Gown Sizes
          </h2>
          <button @click="addSize" class="px-3 py-1.5 bg-purple-50 text-purple-600 dark:bg-purple-900/20 dark:text-purple-400 rounded-lg text-sm font-bold hover:bg-purple-100 transition-colors flex items-center gap-1">
            <span class="material-symbols-outlined text-[18px]">add</span> Add Size
          </button>
        </div>

        <div class="space-y-3">
          <div v-for="(size, index) in gownSizes" :key="index" class="flex items-center gap-3 bg-gray-50 dark:bg-gray-800/50 p-3 rounded-xl border border-gray-200 dark:border-gray-700">
            <div class="cursor-move text-gray-400 hover:text-gray-600">
              <span class="material-symbols-outlined">drag_indicator</span>
            </div>
            <div class="flex-1 space-y-3">
              <div class="grid grid-cols-2 gap-3">
                <div>
                  <label class="block text-[10px] font-bold text-gray-500 uppercase tracking-wider mb-1">ID (Value)</label>
                  <input v-model="size.id" type="text" class="w-full px-3 py-2 bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-lg text-sm outline-none focus:border-purple-500" placeholder="e.g. S, 1, XS">
                </div>
                <div>
                  <label class="block text-[10px] font-bold text-gray-500 uppercase tracking-wider mb-1">Display Label</label>
                  <input v-model="size.name" type="text" class="w-full px-3 py-2 bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-lg text-sm outline-none focus:border-purple-500" placeholder="e.g. Small, Size 1">
                </div>
              </div>
              <div class="grid grid-cols-4 gap-2">
                <div>
                  <label class="block text-[10px] font-bold text-gray-500 uppercase tracking-wider mb-1">Height</label>
                  <input v-model="size.height" type="text" class="w-full px-2 py-1.5 bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-lg text-xs outline-none focus:border-purple-500" placeholder="150 - 160cm">
                </div>
                <div>
                  <label class="block text-[10px] font-bold text-gray-500 uppercase tracking-wider mb-1">Weight</label>
                  <input v-model="size.weight" type="text" class="w-full px-2 py-1.5 bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-lg text-xs outline-none focus:border-purple-500" placeholder="40 - 50kg">
                </div>
                <div>
                  <label class="block text-[10px] font-bold text-gray-500 uppercase tracking-wider mb-1">Length</label>
                  <input v-model="size.length" type="text" class="w-full px-2 py-1.5 bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-lg text-xs outline-none focus:border-purple-500" placeholder="105cm">
                </div>
                <div>
                  <label class="block text-[10px] font-bold text-gray-500 uppercase tracking-wider mb-1">Chest</label>
                  <input v-model="size.chest" type="text" class="w-full px-2 py-1.5 bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-lg text-xs outline-none focus:border-purple-500" placeholder="110cm">
                </div>
              </div>
            </div>
            <button @click="gownSizes.splice(index, 1)" class="p-2 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors mt-4">
              <span class="material-symbols-outlined">delete</span>
            </button>
          </div>
          
          <div v-if="gownSizes.length === 0" class="text-center py-8 text-gray-500 text-sm border-2 border-dashed border-gray-200 dark:border-gray-700 rounded-xl">
            No sizes configured. Add a size to get started.
          </div>
        </div>
      </div>

      <!-- Checklist Items Builder -->
      <div class="bg-white dark:bg-[#1a1b1e] rounded-2xl border border-gray-100 dark:border-gray-800 p-6 shadow-sm">
        <div class="flex items-center justify-between mb-6">
          <h2 class="text-lg font-bold text-gray-900 dark:text-white flex items-center gap-2">
            <span class="material-symbols-outlined text-emerald-500">checklist</span>
            Collection Items (Checklist)
          </h2>
          <button @click="addItem" class="px-3 py-1.5 bg-emerald-50 text-emerald-600 dark:bg-emerald-900/20 dark:text-emerald-400 rounded-lg text-sm font-bold hover:bg-emerald-100 transition-colors flex items-center gap-1">
            <span class="material-symbols-outlined text-[18px]">add</span> Add Item
          </button>
        </div>

        <div class="space-y-3">
          <div v-for="(item, index) in gownItems" :key="index" class="flex items-center gap-3 bg-gray-50 dark:bg-gray-800/50 p-3 rounded-xl border border-gray-200 dark:border-gray-700">
            <div class="cursor-move text-gray-400 hover:text-gray-600">
              <span class="material-symbols-outlined">drag_indicator</span>
            </div>
            <div class="flex-1 grid grid-cols-2 gap-3">
              <div>
                <label class="block text-[10px] font-bold text-gray-500 uppercase tracking-wider mb-1">Item ID</label>
                <input v-model="item.id" type="text" class="w-full px-3 py-2 bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-lg text-sm outline-none focus:border-emerald-500" placeholder="e.g. hat, gown">
              </div>
              <div>
                <label class="block text-[10px] font-bold text-gray-500 uppercase tracking-wider mb-1">Display Name</label>
                <input v-model="item.name" type="text" class="w-full px-3 py-2 bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-lg text-sm outline-none focus:border-emerald-500" placeholder="e.g. Nón lễ phục">
              </div>
            </div>
            <button @click="gownItems.splice(index, 1)" class="p-2 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors mt-4">
              <span class="material-symbols-outlined">delete</span>
            </button>
          </div>
          
          <div v-if="gownItems.length === 0" class="text-center py-8 text-gray-500 text-sm border-2 border-dashed border-gray-200 dark:border-gray-700 rounded-xl">
            No items configured. Add an item to get started.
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
import api from '@/services/api';

const { navigation, bottomNavigation } = useAdminNavigation();
const authStore = useAuthStore();
const currentCampus = computed(() => authStore.user?.campus || 'HCM');

const toast = useToast();
const loading = ref(true);
const saving = ref(false);

const gownSizes = ref([]);
const gownItems = ref([]);

const loadConfig = async () => {
  loading.value = true;
  try {
    const res = await api.get(`/settings/${currentCampus.value}`);
    if (res.data.success) {
      const data = res.data.data;
      if (data.gownSizes) {
        gownSizes.value = JSON.parse(JSON.stringify(data.gownSizes));
      } else {
        gownSizes.value = [
          { id: '1', name: 'S' },
          { id: '2', name: 'M' },
          { id: '3', name: 'L' },
          { id: '4', name: 'XL' }
        ];
      }
      
      if (data.gownItems) {
        gownItems.value = JSON.parse(JSON.stringify(data.gownItems));
      } else {
        gownItems.value = [
          { id: 'gown', name: 'Gown' },
          { id: 'hat', name: 'Hat' },
          { id: 'sash', name: 'Sash' }
        ];
      }
    }
  } catch (error) {
    console.error('Failed to load gown config:', error);
    toast.error('Failed to load configuration');
  } finally {
    loading.value = false;
  }
};

const saveConfig = async () => {
  saving.value = true;
  try {
    // Basic validation
    for (const size of gownSizes.value) {
      if (!size.id || !size.name) {
        toast.error('Please ensure all sizes have an ID and a Name.');
        saving.value = false;
        return;
      }
    }
    for (const item of gownItems.value) {
      if (!item.id || !item.name) {
        toast.error('Please ensure all items have an ID and a Name.');
        saving.value = false;
        return;
      }
    }

    const payload = {
      gownSizes: gownSizes.value,
      gownItems: gownItems.value
    };
    await api.put(`/settings/${currentCampus.value}`, payload);
    toast.success(`Cấu hình lễ phục cơ sở ${currentCampus.value} đã lưu thành công!`);
  } catch (error) {
    console.error('Failed to save config:', error);
    toast.error('Failed to save configuration');
  } finally {
    saving.value = false;
  }
};

const addSize = () => {
  gownSizes.value.push({ id: '', name: '', height: '', weight: '', length: '', chest: '' });
};

const addItem = () => {
  gownItems.value.push({ id: '', name: '' });
};

onMounted(() => {
  loadConfig();
});
</script>
