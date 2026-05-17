<template>
  <ResponsiveLayout
    :navigation="navigation"
    :bottom-navigation="bottomNavigation"
    :page-title="'Ceremony Analytics'"
  >
    <div class="w-full max-w-7xl mx-auto px-4 py-6 space-y-6">
      <!-- Header -->
      <div class="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 class="text-3xl font-black text-black dark:text-white tracking-tight">Ceremony Insight</h1>
          <p class="text-gray-500 dark:text-gray-400 font-medium">Real-time statistics and data visualization</p>
        </div>
        <div class="flex items-center gap-3">
          <button @click="loadData" class="btn btn-glass px-4 py-2 text-sm font-bold flex items-center gap-2">
            <span class="material-symbols-outlined text-sm">refresh</span>
            Refresh Data
          </button>
        </div>
      </div>

      <!-- Quick Stats -->
      <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div v-for="stat in quickStats" :key="stat.label" class="glass-card p-6 border-transparent hover-lift">
          <div class="flex items-center justify-between mb-4">
            <div :class="`w-12 h-12 rounded-2xl ${stat.color} flex items-center justify-center text-white shadow-lg`">
              <span class="material-symbols-outlined">{{ stat.icon }}</span>
            </div>
            <span class="text-[10px] font-black uppercase tracking-widest text-gray-400">{{ stat.trend }}</span>
          </div>
          <p class="text-3xl font-black text-black dark:text-white italic tracking-tighter">{{ stat.value }}</p>
          <p class="text-xs font-bold text-gray-500 uppercase tracking-widest">{{ stat.label }}</p>
        </div>
      </div>

      <!-- Main Charts Row -->
      <div class="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <!-- Distribution by Major -->
        <div class="lg:col-span-1 glass-card p-6 border-transparent bg-white dark:bg-black shadow-sm">
          <h3 class="text-lg font-black text-black dark:text-white mb-6">Major Distribution</h3>
          <div v-if="loading" class="h-64 flex items-center justify-center"><div class="spinner spinner-primary"></div></div>
          <div v-else class="h-[300px]">
             <apexchart type="donut" height="100%" :options="{ ...donutOptions, theme: { mode: currentThemeMode } }" :series="donutSeries"></apexchart>
          </div>
        </div>

        <!-- Registration Timeline -->
        <div class="lg:col-span-2 glass-card p-6 border-transparent bg-white dark:bg-black shadow-sm">
          <h3 class="text-lg font-black text-black dark:text-white mb-6">Registration Growth</h3>
          <div v-if="loading" class="h-64 flex items-center justify-center"><div class="spinner spinner-primary"></div></div>
          <div v-else class="h-[300px]">
             <apexchart type="area" height="100%" :options="{ ...areaOptions, theme: { mode: currentThemeMode } }" :series="areaSeries"></apexchart>
          </div>
        </div>
      </div>

      <!-- Operational Status -->
      <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
         <!-- Deposit Refund Status -->
         <div class="glass-card p-6 border-transparent bg-white dark:bg-black shadow-sm">
          <h3 class="text-lg font-black text-black dark:text-white mb-6">Refund & Finance Status</h3>
          <div v-if="loading" class="h-64 flex items-center justify-center"><div class="spinner spinner-primary"></div></div>
          <div v-else class="h-[300px]">
             <apexchart type="bar" height="100%" :options="{ ...barOptions, theme: { mode: currentThemeMode } }" :series="barSeries"></apexchart>
          </div>
        </div>

        <!-- Check-in Velocity -->
        <div class="glass-card p-6 border-transparent bg-white dark:bg-black shadow-sm">
          <h3 class="text-lg font-black text-black dark:text-white mb-6">Check-in Status</h3>
          <div v-if="loading" class="h-64 flex items-center justify-center"><div class="spinner spinner-primary"></div></div>
          <div v-else class="h-[300px]">
             <apexchart type="radialBar" height="100%" :options="{ ...radialOptions, theme: { mode: currentThemeMode } }" :series="radialSeries"></apexchart>
          </div>
        </div>
      </div>
    </div>
  </ResponsiveLayout>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue';
import { useI18n } from 'vue-i18n';
import ResponsiveLayout from '@/components/common/ResponsiveLayout.vue';
import api from '@/services/api';

const { t } = useI18n();
const loading = ref(true);
const statsData = ref(null);

const navigation = computed(() => [
  { path: '/staff', icon: 'dashboard', label: t('staff.nav_dashboard') },
  { path: '/staff/analytics', icon: 'analytics', label: 'Analytics' },
  { path: '/staff/qr-scanner', icon: 'qr_code_scanner', label: t('staff.nav_qr') },
  { path: '/staff/gown-collection', icon: 'checkroom', label: t('staff.nav_gown') },
  { path: '/staff/finance', icon: 'payments', label: 'Finance' },
  { path: '/staff/student-list', icon: 'group', label: t('staff.nav_students') },
  { path: '/staff/monitor', icon: 'monitor_heart', label: 'Monitor' },
  { path: '/staff/settings', icon: 'settings', label: t('staff.nav_settings') }
]);

const bottomNavigation = computed(() => [
  { path: '/staff', icon: 'home', label: t('staff.nav_home') },
  { path: '/staff/analytics', icon: 'analytics', label: 'Analytics' },
  { path: '/staff/qr-scanner', icon: 'qr_code_scanner', label: t('staff.nav_scan') },
  { path: '/staff/finance', icon: 'payments', label: 'Refunds' }
]);

const quickStats = computed(() => {
  if (!statsData.value) return [];
  const { overview, gowns, payments } = statsData.value;
  return [
    { label: 'Total Registered', value: overview?.totalRegistrations || 0, icon: 'groups', color: 'bg-blue-600', trend: 'Live' },
    { label: 'Gowns Collected', value: gowns?.totalCollected || 0, icon: 'checkroom', color: 'bg-emerald-600', trend: `${gowns?.collectionRate || 0}%` },
    { label: 'Refunds Processed', value: payments?.completedCount || 0, icon: 'payments', color: 'bg-amber-600', trend: 'Finance' },
    { label: 'Check-ins Today', value: overview?.confirmedRegistrations || 0, icon: 'verified_user', color: 'bg-purple-600', trend: 'Check-in' }
  ];
});

// ApexCharts Options
const donutSeries = ref([]);
const donutOptions = ref({
  chart: { type: 'donut', fontFamily: 'DM Sans' },
  labels: [],
  colors: ['#0ea5e9', '#10b981', '#f59e0b', '#8b5cf6', '#ef4444', '#14b8a6'],
  plotOptions: { pie: { donut: { size: '70%', labels: { show: true, total: { show: true, label: 'Total' } } } } },
  dataLabels: { enabled: false },
  legend: { position: 'bottom', labels: { colors: 'currentColor' } }
});

const isDark = ref(document.documentElement.classList.contains('dark'));
const currentThemeMode = computed(() => isDark.value ? 'dark' : 'light');

onMounted(() => {
  const observer = new MutationObserver(() => {
    isDark.value = document.documentElement.classList.contains('dark');
  });
  observer.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
});

const areaSeries = ref([]);
const areaOptions = ref({
  chart: { type: 'area', toolbar: { show: false }, zoom: { enabled: false }, fontFamily: 'DM Sans' },
  stroke: { curve: 'smooth', width: 3 },
  colors: ['#0ea5e9'],
  fill: { type: 'gradient', gradient: { shadeIntensity: 1, opacityFrom: 0.45, opacityTo: 0.05, stops: [20, 100] } },
  dataLabels: { enabled: false },
  xaxis: { categories: [], labels: { style: { colors: '#888' } } },
  yaxis: { labels: { style: { colors: '#888' } } },
  tooltip: { theme: 'dark' }
});

const barSeries = ref([]);
const barOptions = ref({
  chart: { type: 'bar', toolbar: { show: false }, fontFamily: 'DM Sans' },
  colors: ['#10b981', '#f59e0b'],
  plotOptions: { bar: { borderRadius: 8, columnWidth: '50%' } },
  xaxis: { categories: ['Paid', 'Pending'], labels: { style: { colors: '#888' } } },
  yaxis: { labels: { style: { colors: '#888' } } },
  dataLabels: { enabled: false }
});

const radialSeries = ref([0]);
const radialOptions = ref({
  chart: { type: 'radialBar', fontFamily: 'DM Sans' },
  plotOptions: {
    radialBar: {
      startAngle: -135,
      endAngle: 135,
      hollow: { size: '70%' },
      track: { background: '#e7e7e7', strokeWidth: '97%' },
      dataLabels: {
        name: { show: true, fontSize: '16px', color: '#888', offsetY: -10 },
        value: { show: true, fontSize: '30px', fontWeight: '900', color: 'currentColor', offsetY: 5, formatter: val => val + '%' }
      }
    }
  },
  stroke: { lineCap: 'round' },
  labels: ['Check-in Status']
});

const loadData = async () => {
  loading.value = true;
  try {
    const response = await api.get('/staff/statistics');
    if (response.data.success) {
      const data = response.data.data;
      statsData.value = data;

      // Distribution Donut
      donutSeries.value = data.charts.majorsDistribution.map(m => m.count);
      donutOptions.value = { ...donutOptions.value, labels: data.charts.majorsDistribution.map(m => m.major) };

      // Registration Area
      areaSeries.value = [{ name: 'Registrations', data: data.charts.registrationTimeline.map(t => t.count).reverse() }];
      areaOptions.value = { ...areaOptions.value, xaxis: { ...areaOptions.value.xaxis, categories: data.charts.registrationTimeline.map(t => t.date.split('-').slice(1).join('/')).reverse() } };

      // Finance Bar
      barSeries.value = [{
        name: 'Count',
        data: [data.payments.completedCount || 0, data.payments.pendingCount || 0]
      }];

      // Radial Check-in
      radialSeries.value = [data.overview.registrationRate || 0];
    }
  } catch (err) {
    console.error('Error loading analytics:', err);
  } finally {
    loading.value = false;
  }
};

onMounted(() => {
  loadData();
});
</script>
