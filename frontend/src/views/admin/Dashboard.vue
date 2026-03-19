<template>
  <ResponsiveLayout
    :navigation="navigation"
    :bottom-navigation="bottomNavigation"
    :page-title="$t('admin.dashboard')"
    :show-notifications="true"
  >
    <div class="w-full max-w-7xl mx-auto px-4 py-8">
      <!-- Header Section -->
      <div class="glass-card mb-10 border-none relative overflow-hidden group min-h-[220px] flex items-center p-10 lg:p-14">
        <!-- Animated Background Elements -->
        <div class="absolute inset-0 bg-gradient-to-br from-blue-600/20 via-purple-600/20 to-pink-600/20 dark:from-blue-600/40 dark:via-purple-600/40 dark:to-pink-600/40 animate-mesh opacity-50"></div>
        <div class="absolute top-[-20%] right-[-10%] w-[50%] h-[150%] bg-blue-500/10 blur-[120px] rounded-full animate-pulse-slow"></div>
        <div class="absolute bottom-[-20%] left-[-10%] w-[50%] h-[150%] bg-purple-500/10 blur-[120px] rounded-full animate-pulse-slow" style="animation-delay: 2s"></div>
        
        <div class="relative z-10 w-full">
          <div class="flex flex-col md:flex-row md:items-center justify-between gap-8">
            <div class="max-w-2xl">
              <div class="flex items-center gap-3 mb-4">
                <div class="px-3 py-1 rounded-full bg-blue-500/10 border border-blue-500/20 flex items-center gap-2">
                  <span class="w-1.5 h-1.5 rounded-full bg-blue-500 animate-ping"></span>
                  <span class="text-[10px] font-black uppercase tracking-widest text-blue-600 dark:text-blue-400">System Live</span>
                </div>
                <span class="text-[10px] font-black uppercase tracking-widest text-gray-400">v2.4.0-pro</span>
              </div>
              <h1 class="text-4xl lg:text-5xl font-black text-gray-900 dark:text-white mb-4 tracking-tighter leading-tight">
                System <span class="text-transparent bg-clip-text bg-gradient-to-r from-blue-600 via-purple-600 to-pink-600">Intelligence</span> Overview
              </h1>
              <p class="text-gray-500 dark:text-gray-400 font-medium text-lg max-w-lg leading-relaxed">
                Centralized control for ceremony operations, student metrics, and financial reconciliations.
              </p>
            </div>

            <div class="flex items-center gap-4">
              <div class="glass p-6 rounded-3xl border-white/50 dark:border-white/5 shadow-premium text-center min-w-[140px]">
                <p class="text-[10px] font-black uppercase tracking-widest text-gray-400 mb-1">Health Index</p>
                <p class="text-3xl font-black text-emerald-500">98.2<span class="text-sm opacity-50">%</span></p>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Quick Stats Grid -->
      <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-10">
        <div
          v-for="stat in stats"
          :key="stat.label"
          class="glass-card p-8 border-none shadow-premium hover-lift group relative overflow-hidden"
        >
          <!-- Decoration -->
          <div class="absolute -right-4 -bottom-4 w-24 h-24 rounded-full opacity-5 group-hover:opacity-10 transition-opacity" :class="stat.bgColor"></div>
          
          <div class="flex flex-col h-full relative z-10">
            <div class="flex items-center justify-between mb-8">
              <div :class="['w-14 h-14 rounded-2xl flex items-center justify-center shadow-lg transform group-hover:scale-110 transition-transform duration-500', stat.bgColor]">
                <span class="material-symbols-outlined text-3xl text-white">{{ stat.icon }}</span>
              </div>
              <div :class="['px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest flex items-center gap-1.5 shadow-sm', stat.trend.class.includes('green') ? 'bg-emerald-500/10 text-emerald-600' : 'bg-blue-500/10 text-blue-600']">
                 {{ stat.trend.text }}
              </div>
            </div>
            
            <p class="text-[11px] font-black text-gray-400 uppercase tracking-[0.2em] mb-2">{{ stat.label }}</p>
            <div class="flex items-baseline gap-2">
              <h3 class="text-4xl font-black text-gray-900 dark:text-white tracking-tighter leading-none">
                {{ stat.value.split('/')[0] }}
              </h3>
              <span v-if="stat.value.includes('/')" class="text-sm font-bold text-gray-400">/ {{ stat.value.split('/')[1] }}</span>
            </div>
          </div>
        </div>
      </div>

      <!-- Management Row -->
      <div class="mb-12">
        <div class="flex items-center gap-3 mb-8">
          <div class="w-1.5 h-6 bg-blue-600 rounded-full"></div>
          <h2 class="text-xl font-black text-gray-900 dark:text-white uppercase tracking-wider">Management Console</h2>
        </div>
        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <button
            v-for="shortcut in managementShortcuts"
            :key="shortcut.label"
            @click="$router.push(shortcut.path)"
            class="flex flex-col items-start p-8 glass-card border-none hover:shadow-premium group transition-all duration-300 relative overflow-hidden text-left"
          >
            <!-- Hover Effect Background -->
            <div class="absolute inset-0 bg-blue-600/5 translate-y-full group-hover:translate-y-0 transition-transform duration-500"></div>
            
            <div :class="['w-16 h-16 rounded-2xl flex items-center justify-center mb-6 shadow-lg group-hover:scale-110 transition-transform duration-500 relative z-10', shortcut.bgColor]">
              <span class="material-symbols-outlined text-3xl" :class="shortcut.textColor">{{ shortcut.icon }}</span>
            </div>
            <h3 class="text-lg font-black text-gray-900 dark:text-white mb-2 tracking-tight relative z-10">{{ shortcut.label }}</h3>
            <p class="text-xs font-bold text-gray-400 dark:text-gray-500 leading-relaxed relative z-10">{{ shortcut.description }}</p>
            
            <div class="mt-6 flex items-center gap-2 text-[10px] font-black uppercase tracking-widest text-blue-600 group-hover:gap-4 transition-all relative z-10">
              Access Module
              <span class="material-symbols-outlined text-sm">arrow_forward</span>
            </div>
          </button>
        </div>
      </div>

      <!-- Two Column Layout -->
      <div class="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <!-- Main Stats / Trends -->
        <div class="lg:col-span-2 space-y-8">
          <!-- Charts -->
          <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
             <div class="glass-card p-8 border-none shadow-premium">
                <h2 class="text-lg font-black text-gray-900 dark:text-white mb-6 uppercase tracking-wider">Registration Growth</h2>
                <div style="height: 250px" class="opacity-80">
                  <Chart type="line" :data="registrationChartData" />
                </div>
             </div>
             <div class="glass-card p-8 border-none shadow-premium">
                <h2 class="text-lg font-black text-gray-900 dark:text-white mb-6 uppercase tracking-wider">Status Distribution</h2>
                <div style="height: 250px" class="opacity-80">
                  <Chart type="doughnut" :data="statusChartData" />
                </div>
             </div>
          </div>

          <!-- Recent Activities -->
          <div class="glass-card p-8 border-none shadow-premium">
            <div class="flex items-center justify-between mb-8">
              <h2 class="text-lg font-black text-gray-900 dark:text-white uppercase tracking-wider">Real-time Activity</h2>
              <button class="px-4 py-1.5 rounded-full bg-blue-500/10 text-blue-600 text-[10px] font-black uppercase tracking-widest hover:bg-blue-500/20 transition-all">Archive</button>
            </div>
            <div class="space-y-4">
              <div
                v-for="activity in recentActivities"
                :key="activity.id"
                class="flex items-center gap-6 p-5 bg-white/40 dark:bg-white/5 rounded-3xl border border-white/50 dark:border-white/5 group hover:border-blue-500/30 transition-all"
              >
                <div :class="['w-12 h-12 rounded-2xl flex items-center justify-center flex-shrink-0 shadow-md transform group-hover:rotate-12 transition-transform text-white', activity.iconBg]">
                  <span class="material-symbols-outlined text-xl">{{ activity.icon }}</span>
                </div>
                <div class="flex-1 min-w-0">
                  <div class="flex items-center justify-between mb-1">
                    <p class="font-black text-sm text-gray-900 dark:text-white tracking-tight uppercase">{{ activity.title }}</p>
                    <p class="text-[10px] font-bold text-gray-400 italic">{{ activity.time }}</p>
                  </div>
                  <p class="text-xs font-bold text-gray-500 dark:text-gray-400 line-clamp-1">{{ activity.description }}</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- Sidebar Actions -->
        <div class="space-y-6">
          <!-- System Integrity -->
          <div class="glass-card bg-gradient-to-br from-emerald-500 to-teal-600 p-8 border-none text-white shadow-premium relative overflow-hidden group">
            <div class="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full -mr-16 -mt-16 blur-2xl group-hover:scale-150 transition-transform duration-700"></div>
            <div class="relative z-10">
              <div class="w-12 h-12 rounded-xl bg-white/20 backdrop-blur-md flex items-center justify-center mb-6">
                <span class="material-symbols-outlined text-2xl">verified_user</span>
              </div>
              <h3 class="font-black text-2xl mb-2 tracking-tighter italic">System Integrity</h3>
              <p class="text-emerald-100 text-xs font-bold uppercase tracking-widest mb-6 whitespace-nowrap overflow-hidden">Operational Reliability 100%</p>
              <div class="h-1.5 w-full bg-white/20 rounded-full overflow-hidden">
                <div class="h-full bg-white w-full animate-pulse-slow"></div>
              </div>
            </div>
          </div>

          <!-- Quick Actions -->
          <div class="glass-card p-8 border-none shadow-premium">
            <h3 class="text-md font-black text-gray-900 dark:text-white mb-6 uppercase tracking-wider">Quick Operations</h3>
            <div class="space-y-3">
              <button
                v-for="action in quickActions"
                :key="action.label"
                @click="$router.push(action.path)"
                class="group w-full flex items-center justify-between p-4 rounded-2xl bg-gray-50 hover:bg-blue-50 dark:bg-gray-900 dark:hover:bg-blue-900/20 text-gray-600 dark:text-gray-400 hover:text-blue-600 dark:hover:text-blue-400 transition-all border border-transparent hover:border-blue-100 dark:hover:border-blue-800"
              >
                <div class="flex items-center gap-4">
                  <span class="material-symbols-outlined text-xl">{{ action.icon }}</span>
                  <span class="text-xs font-black uppercase tracking-tight">{{ action.label }}</span>
                </div>
                <span class="material-symbols-outlined text-sm opacity-0 group-hover:opacity-100 transition-opacity">add_circle</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  </ResponsiveLayout>
</template>

<script setup>
import { ref } from 'vue';
import ResponsiveLayout from '@/components/ResponsiveLayout.vue';
import Chart from '@/components/Chart.vue';

const navigation = [
  { path: '/admin', icon: 'dashboard', label: 'Dashboard' },
  { path: '/admin/students', icon: 'group', label: 'Student Management' },
  { path: '/admin/registrations', icon: 'how_to_reg', label: 'Registrations' },
  { path: '/admin/tickets', icon: 'confirmation_number', label: 'Ticket Management' },
  { path: '/admin/seats', icon: 'event_seat', label: 'Seat Management' },
  { path: '/admin/announcements', icon: 'campaign', label: 'Announcements' },
  { path: '/admin/settings', icon: 'settings', label: 'System Settings' }
];

const bottomNavigation = [
  { path: '/admin', icon: 'home', label: 'Home' },
  { path: '/admin/students', icon: 'group', label: 'Students' },
  { path: '/admin/registrations', icon: 'how_to_reg', label: 'Register' },
  { path: '/admin/settings', icon: 'settings', label: 'Settings' }
];

const stats = [
  {
    icon: 'group',
    value: '2,547',
    label: 'Total Students',
    bgColor: 'bg-blue-100 dark:bg-blue-900/20',
    textColor: 'text-blue-600',
    trend: { text: '+12%', class: 'bg-green-100 text-green-600' }
  },
  {
    icon: 'how_to_reg',
    value: '1,892',
    label: 'Active Registrations',
    bgColor: 'bg-green-100 dark:bg-green-900/20',
    textColor: 'text-green-600',
    trend: { text: '+8%', class: 'bg-green-100 text-green-600' }
  },
  {
    icon: 'confirmation_number',
    value: '1,756',
    label: 'Tickets Generated',
    bgColor: 'bg-purple-100 dark:bg-purple-900/20',
    textColor: 'text-purple-600',
    trend: { text: '+15%', class: 'bg-green-100 text-green-600' }
  },
  {
    icon: 'event_seat',
    value: '4,234/5,000',
    label: 'Seats Booked',
    bgColor: 'bg-orange-100 dark:bg-orange-900/20',
    textColor: 'text-orange-600',
    trend: { text: '85%', class: 'bg-blue-100 text-blue-600' }
  }
];

const registrationChartData = ref({
  labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'],
  datasets: [{
    label: 'Registrations',
    data: [450, 680, 920, 1200, 1560, 1892],
    borderColor: 'rgb(10, 71, 194)',
    backgroundColor: 'rgba(10, 71, 194, 0.1)',
    tension: 0.4,
    fill: true
  }]
});

const statusChartData = ref({
  labels: ['Confirmed', 'Pending', 'Cancelled'],
  datasets: [{
    data: [1456, 336, 100],
    backgroundColor: [
      'rgb(34, 197, 94)',
      'rgb(251, 191, 36)',
      'rgb(239, 68, 68)'
    ]
  }]
});

const managementShortcuts = [
  {
    icon: 'group',
    label: 'Student Management',
    description: 'Manage student records',
    path: '/admin/students',
    bgColor: 'bg-blue-100 dark:bg-blue-900/20',
    textColor: 'text-blue-600'
  },
  {
    icon: 'how_to_reg',
    label: 'Registrations',
    description: 'Review and approve',
    path: '/admin/registrations',
    bgColor: 'bg-green-100 dark:bg-green-900/20',
    textColor: 'text-green-600'
  },
  {
    icon: 'confirmation_number',
    label: 'Ticket Management',
    description: 'Track ticket status',
    path: '/admin/tickets',
    bgColor: 'bg-purple-100 dark:bg-purple-900/20',
    textColor: 'text-purple-600'
  },
  {
    icon: 'event_seat',
    label: 'Seat Management',
    description: 'Manage seating layout',
    path: '/admin/seats',
    bgColor: 'bg-orange-100 dark:bg-orange-900/20',
    textColor: 'text-orange-600'
  },
  {
    icon: 'campaign',
    label: 'Announcements',
    description: 'Send notifications',
    path: '/admin/announcements',
    bgColor: 'bg-pink-100 dark:bg-pink-900/20',
    textColor: 'text-pink-600'
  },
  {
    icon: 'settings',
    label: 'System Settings',
    description: 'Configure system',
    path: '/admin/settings',
    bgColor: 'bg-gray-100 dark:bg-gray-700',
    textColor: 'text-gray-600 dark:text-gray-400'
  }
];

const recentActivities = [
  {
    id: 1,
    icon: 'person_add',
    iconBg: 'bg-green-500',
    title: 'New Student Registered',
    description: 'John Doe completed registration',
    time: '2 minutes ago'
  },
  {
    id: 2,
    icon: 'how_to_reg',
    iconBg: 'bg-blue-500',
    title: 'Registration Approved',
    description: 'Jane Smith - GCS220045',
    time: '15 minutes ago'
  },
  {
    id: 3,
    icon: 'confirmation_number',
    iconBg: 'bg-purple-500',
    title: 'Ticket Generated',
    description: 'Batch processing completed',
    time: '1 hour ago'
  },
  {
    id: 4,
    icon: 'campaign',
    iconBg: 'bg-orange-500',
    title: 'Announcement Published',
    description: 'Gown collection reminder sent',
    time: '3 hours ago'
  }
];

const quickActions = [
  { icon: 'person_add', label: 'Add Student', path: '/admin/students' },
  { icon: 'campaign', label: 'Send Announcement', path: '/admin/announcements' },
  { icon: 'download', label: 'Export Data', path: '/admin/reports' }
];
</script>
