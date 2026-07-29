import { computed } from 'vue';
import { useI18n } from 'vue-i18n';

export function useAdminNavigation() {
  const { t } = useI18n();

  const navigation = computed(() => [
    { label: t('admin.user_management', 'User Management'), path: '/admin/users', icon: 'manage_accounts' },
    { label: t('admin.student_management', 'Student Management'), path: '/admin/students', icon: 'group' },
    { label: t('admin.registration_management', 'Registration Management'), path: '/admin/registrations', icon: 'how_to_reg' },
    { label: t('admin.ticket_management', 'Ticket Management'), path: '/admin/tickets', icon: 'confirmation_number' },
    { label: t('admin.seat_management', 'Seat Management'), path: '/admin/seats', icon: 'event_seat' },
    { label: t('admin.seat_map_builder', 'Seat Map Builder'), path: '/admin/seat-map-builder', icon: 'map' },
    { label: t('admin.gown_config', 'Gown Configuration'), path: '/admin/gown-config', icon: 'format_size' },
    { label: t('admin.post_management', 'Post Management'), path: '/admin/posts', icon: 'article' },
    { label: t('admin.audit_logs', 'Audit Logs'), path: '/admin/audit-logs', icon: 'policy' },
    { label: t('admin.settings', 'Settings'), path: '/admin/settings', icon: 'settings' }
  ]);

  const bottomNavigation = computed(() => [
    { label: t('admin.user_management', 'Users'), path: '/admin/users', icon: 'manage_accounts' },
    { label: t('admin.student_management', 'Students'), path: '/admin/students', icon: 'group' },
    { label: t('admin.registration_management', 'Register'), path: '/admin/registrations', icon: 'how_to_reg' },
    { label: t('admin.settings', 'Settings'), path: '/admin/settings', icon: 'settings' }
  ]);

  return {
    navigation,
    bottomNavigation
  };
}
