import { ref, computed, onMounted } from 'vue';
import { useI18n } from 'vue-i18n';
import api from '@/services/api';

export function useStaffAnalytics() {
  const { t } = useI18n();
  const loading = ref(true);
  const statsData = ref(null);
  const hoveredPoint = ref(null);
  const hoveredSegment = ref(null);

  const navigation = computed(() => [
    { path: '/staff', icon: 'dashboard', label: t('staff.nav_dashboard') },
    { path: '/staff/analytics', icon: 'analytics', label: t('staff.nav_analytics') },
    { path: '/staff/qr-scanner', icon: 'qr_code_scanner', label: t('staff.nav_qr') },
    { path: '/staff/gown-collection', icon: 'checkroom', label: t('staff.nav_gown') },
    { path: '/staff/logistics', icon: 'inventory_2', label: t('staff.nav_logistics', 'Logistics') },
    { path: '/staff/finance', icon: 'payments', label: t('staff.nav_refunds', 'Refunds') },
    { path: '/staff/seat-management', icon: 'event_seat', label: t('staff.nav_seat') },
    { path: '/staff/student-list', icon: 'group', label: t('staff.nav_students') },
    { path: '/staff/monitor', icon: 'monitor_heart', label: t('staff.nav_monitor') },
    { path: '/staff/settings', icon: 'settings', label: t('staff.nav_settings') },
    { path: '/staff/chat', icon: 'support_agent', label: t('staff.nav_chat') }
  ]);

  const bottomNavigation = computed(() => [
    { path: '/staff', icon: 'home', label: t('staff.nav_home') },
    { path: '/staff/qr-scanner', icon: 'qr_code_scanner', label: t('staff.nav_scan') },
    { path: '/staff/gown-collection', icon: 'checkroom', label: t('staff.nav_gown') },
    { path: '/staff/logistics', icon: 'inventory_2', label: t('staff.nav_logistics', 'Logistics') },
    { path: '/staff/finance', icon: 'payments', label: t('staff.nav_refunds', 'Refunds') },
    { path: '/staff/student-list', icon: 'group', label: t('staff.nav_students') }
  ]);

  const quickStats = computed(() => {
    if (!statsData.value) return [];
    const { overview, gowns, payments } = statsData.value;
    return [
      { label: t('staff.total_registered', 'Total Registered'), value: overview?.totalRegistrations || 0, icon: 'groups', color: 'bg-gradient-to-br from-indigo-500 to-blue-500', trend: t('staff.live', 'Live') },
      { label: t('staff.gowns_collected', 'Gowns Collected'), value: gowns?.totalCollected || 0, icon: 'checkroom', color: 'bg-gradient-to-br from-emerald-500 to-teal-500', trend: `${gowns?.collectionRate || 0}%` },
      { label: t('staff.refunds_processed', 'Refunds Processed'), value: payments?.completedCount || 0, icon: 'payments', color: 'bg-gradient-to-br from-rose-500 to-pink-500', trend: t('staff.finance', 'Finance') },
      { label: t('staff.checkins_today', 'Check-ins Today'), value: overview?.confirmedRegistrations || 0, icon: 'verified_user', color: 'bg-gradient-to-br from-cyan-500 to-blue-500', trend: t('staff.check_in', 'Check-in') }
    ];
  });

  // Real-time Check-in stats
  const confirmedCheckins = computed(() => statsData.value?.overview?.confirmedRegistrations || 0);
  const totalCheckins = computed(() => statsData.value?.overview?.totalRegistrations || 1);
  const checkInPercentage = computed(() => statsData.value?.overview?.registrationRate || 0);

  // Gauge circle stroke calculation khuyết góc
  const radialOffset = computed(() => {
    const rate = checkInPercentage.value / 100;
    return 235.6 * (1 - rate);
  });

  // Gown Size Distribution sorted mapping
  const sizeOrder = ['XS', 'S', 'M', 'L', 'XL', 'XXL', 'XXXL'];
  const sortedSizeDistribution = computed(() => {
    if (!statsData.value?.gowns?.sizeDistribution) return [];
    const dist = statsData.value.gowns.sizeDistribution;
    const total = dist.reduce((sum, item) => sum + item.count, 0);

    return [...dist]
      .map(item => ({
        ...item,
        percent: total > 0 ? Math.round((item.count / total) * 100) : 0
      }))
      .sort((a, b) => {
        const idxA = sizeOrder.indexOf(a.size);
        const idxB = sizeOrder.indexOf(b.size);
        return (idxA === -1 ? 99 : idxA) - (idxB === -1 ? 99 : idxB);
      });
  });

  // Interactive Donut segment arcs calculations
  const totalMajorsCount = computed(() => {
    if (!statsData.value?.charts?.majorsDistribution) return 0;
    return statsData.value.charts.majorsDistribution.reduce((sum, m) => sum + m.count, 0);
  });

  const donutSegments = computed(() => {
    if (!statsData.value?.charts?.majorsDistribution || totalMajorsCount.value === 0) return [];
    const dist = statsData.value.charts.majorsDistribution;
    const total = totalMajorsCount.value;
    const colors = ['#6366f1', '#f59e0b', '#10b981', '#06b6d4', '#ec4899', '#8b5cf6'];

    let accumulatedPercent = 0;
    const radius = 60;
    const circumference = 2 * Math.PI * radius; // ~376.99

    return dist.map((item, index) => {
      const percent = item.count / total;
      const strokeLength = percent * circumference;
      const strokeOffset = circumference - (accumulatedPercent * circumference);
      accumulatedPercent += percent;

      return {
        label: item.major || t('staff.other', 'Other'),
        value: item.count,
        percent: Math.round(percent * 100),
        strokeDasharray: `${strokeLength} ${circumference - strokeLength}`,
        strokeDashoffset: strokeOffset,
        color: colors[index % colors.length]
      };
    });
  });

  const activeSegment = computed(() => {
    if (hoveredSegment.value === null) return null;
    return donutSegments.value[hoveredSegment.value];
  });

  // Smooth Area Spline Chart math coordinates
  const splineCoordinates = computed(() => {
    if (!statsData.value?.charts?.registrationTimeline) return [];
    const timeline = statsData.value.charts.registrationTimeline;
    const data = timeline.map(t => t.count).reverse();
    const maxVal = Math.max(...data, 8);

    const width = 500;
    const height = 200;
    const paddingLeft = 40;
    const paddingRight = 20;
    const paddingTop = 20;
    const paddingBottom = 30;

    const chartWidth = width - paddingLeft - paddingRight;
    const chartHeight = height - paddingTop - paddingBottom;

    return data.map((val, i) => {
      const x = paddingLeft + i * (chartWidth / (data.length - 1));
      const y = paddingTop + chartHeight - (val / maxVal) * chartHeight;
      const rawDate = timeline[timeline.length - 1 - i].date;
      const dateFormatted = rawDate.split('-').slice(1).join('/');

      return { x, y, value: val, label: dateFormatted };
    });
  });

  const splinePath = computed(() => {
    const coords = splineCoordinates.value;
    if (coords.length === 0) return '';

    let path = `M ${coords[0].x} ${coords[0].y}`;
    for (let i = 0; i < coords.length - 1; i++) {
      const curr = coords[i];
      const next = coords[i + 1];

      const cpX1 = curr.x + (next.x - curr.x) / 3;
      const cpY1 = curr.y;
      const cpX2 = curr.x + 2 * (next.x - curr.x) / 3;
      const cpY2 = next.y;

      path += ` C ${cpX1} ${cpY1}, ${cpX2} ${cpY2}, ${next.x} ${next.y}`;
    }
    return path;
  });

  const areaPath = computed(() => {
    const coords = splineCoordinates.value;
    if (coords.length === 0) return '';

    const yBottom = 170;
    let path = splinePath.value;
    path += ` L ${coords[coords.length - 1].x} ${yBottom}`;
    path += ` L ${coords[0].x} ${yBottom} Z`;
    return path;
  });

  const loadData = async () => {
    loading.value = true;
    try {
      const response = await api.get('/staff/statistics');
      if (response.data.success) {
        statsData.value = response.data.data;
      }
    } catch (err) {
      console.error('Error loading analytics:', err);
    } finally {
      loading.value = false;
    }
  };

  return {
    loading,
    navigation,
    bottomNavigation,
    quickStats,
    confirmedCheckins,
    totalCheckins,
    checkInPercentage,
    radialOffset,
    sortedSizeDistribution,
    totalMajorsCount,
    donutSegments,
    activeSegment,
    hoveredSegment,
    hoveredPoint,
    splineCoordinates,
    splinePath,
    areaPath,
    loadData
  };
}
