import { createRouter, createWebHistory } from 'vue-router';
import { useAuthStore } from '@/stores/auth';

const routes = [
    {
        path: '/',
        name: 'Landing',
        component: () => import('@/views/public/LandingPage.vue'),
        meta: {
            title: 'Home Page | Greenwich Graduation Ceremony',
            description: 'Welcome to the official registration portal for the Greenwich Graduation Ceremony. Register now to secure your spot and receive your e-ticket.'
        }
    },
    {
        path: '/login',
        name: 'Login',
        component: () => import('@/views/auth/LoginPage.vue'),
    },
    {
        path: '/posts/:id',
        name: 'PostDetail',
        component: () => import('@/views/public/PostDetail.vue'),
    },
    {
        path: '/forgot-password',
        name: 'ForgotPassword',
        component: () => import('@/views/auth/ForgotPassword.vue'),
    },
    // Quick Links Pages
    {
        path: '/about',
        name: 'About',
        component: () => import('@/views/public/About.vue'),
        meta: {
            title: 'About Us | Greenwich Graduation Ceremony',
            description: 'Learn about the organization process and detailed information about the Greenwich University Graduation Ceremony.'
        }
    },
    {
        path: '/programs',
        name: 'Programs',
        component: () => import('@/views/public/Programs.vue'),
        meta: {
            title: 'Programs | Greenwich Graduation Ceremony',
            description: 'Explore the detailed program for the Graduation Ceremony, including event timelines and activities honoring outstanding students.'
        }
    },
    {
        path: '/contact',
        name: 'Contact',
        component: () => import('@/views/public/Contact.vue'),
        meta: {
            title: 'Contact Us | Greenwich Graduation Ceremony',
            description: 'Contact the Greenwich University Graduation Ceremony Organizing Committee for assistance with inquiries.'
        }
    },
    {
        path: '/faq',
        name: 'FAQ',
        component: () => import('@/views/public/FAQ.vue'),
        meta: {
            title: 'FAQ | Greenwich Graduation Ceremony',
            description: 'Frequently asked questions about the Graduation Ceremony: gown collection procedures, purchasing additional tickets, and attendance regulations.'
        }
    },
    // Public RSVP page (no auth required)
    {
        path: '/rsvp/:token',
        name: 'RsvpPage',
        component: () => import('@/views/public/RsvpPage.vue'),
        meta: { public: true }
    },
    // Student Routes
    {
        path: '/student/invitations',
        name: 'StudentInvitations',
        component: () => import('@/views/student/InvitationManager.vue'),
        meta: { requiresAuth: true, role: 'student' }
    },
    {
        path: '/student',
        redirect: '/student/dashboard',
        meta: { requiresAuth: true, role: 'student' },
        children: [
            {
                path: 'dashboard',
                name: 'StudentDashboard',
                component: () => import('@/views/student/Dashboard.vue'),
            },
            {
                path: 'registration',
                name: 'StudentRegistration',
                component: () => import('@/views/student/Registration.vue'),
            },
            {
                path: 'seat-booking',
                name: 'StudentSeatBooking',
                component: () => import('@/views/student/SeatBooking.vue'),
            },
            {
                path: 'ticket',
                name: 'StudentTicket',
                component: () => import('@/views/student/Ticket.vue'),
            },
            {
                path: 'profile',
                name: 'StudentProfile',
                component: () => import('@/views/student/Profile.vue'),
            },
            {
                path: 'change-password',
                name: 'StudentChangePassword',
                component: () => import('@/views/student/ChangePassword.vue'),
            },

            {
                path: 'settings',
                name: 'StudentSettings',
                component: () => import('@/views/student/Settings.vue'),
            },
            {
                path: 'payment',
                name: 'StudentPayment',
                component: () => import('@/views/student/Payment.vue'),
            },
            {
                path: 'booking-confirmation',
                name: 'StudentBookingConfirmation',
                component: () => import('@/views/student/BookingConfirmation.vue'),
            },
            {
                path: 'payment-gateway',
                name: 'StudentPaymentGateway',
                component: () => import('@/views/student/PaymentGateway.vue'),
            },
            {
                path: 'notifications',
                name: 'StudentNotifications',
                component: () => import('@/views/student/Notifications.vue'),
            },
            {
                path: 'help',
                name: 'StudentHelp',
                component: () => import('@/views/student/Help.vue'),
            },
            {
                path: 'gown-collection',
                name: 'StudentGownCollection',
                component: () => import('@/views/student/GownCollection.vue'),
            },
            {
                path: 'gown-return',
                name: 'StudentGownReturn',
                component: () => import('@/views/student/GownReturn.vue'),
            },
            {
                path: 'chat',
                name: 'StudentSupportChat',
                component: () => import('@/views/student/StudentChat.vue'),
            },
            {
                path: 'community',
                name: 'StudentCommunity',
                component: () => import('@/views/student/Community.vue'),
            },
        ],
    },
    // Staff Routes
    {
        path: '/staff',
        meta: { requiresAuth: true, role: 'staff' },
        children: [
            {
                path: '',
                name: 'StaffDashboard',
                component: () => import('@/views/staff/Dashboard.vue'),
            },
            {
                path: 'analytics',
                name: 'StaffAnalytics',
                component: () => import('@/views/staff/Analytics.vue'),
            },
            {
                path: 'qr-scanner',
                redirect: '/staff/entry-scanner',
            },
            {
                path: 'entry-scanner',
                name: 'StaffEntryScanner',
                component: () => import('@/views/staff/QRScanner.vue'),
            },
            {
                path: 'logistics-scanner',
                name: 'StaffLogisticsScanner',
                component: () => import('@/views/staff/QRScanner.vue'),
            },
            {
                path: 'return-scanner',
                name: 'StaffReturnScanner',
                component: () => import('@/views/staff/QRScanner.vue'),
            },
            {
                path: 'gown-collection',
                name: 'StaffGownCollection',
                component: () => import('@/views/staff/GownCollection.vue'),
            },
            {
                path: 'logistics',
                name: 'StaffLogisticsManagement',
                component: () => import('@/views/staff/LogisticsManagement.vue'),
            },

            {
                path: 'finance',
                name: 'StaffFinanceManagement',
                component: () => import('@/views/staff/FinanceManagement.vue'),
            },
            {
                path: 'seat-management',
                alias: 'seats',
                name: 'StaffSeatManagement',
                component: () => import('@/views/staff/SeatManagement.vue'),
            },
            {
                path: 'monitor',
                name: 'StaffCeremonyMonitor',
                component: () => import('@/views/staff/CeremonyMonitor.vue'),
            },
            {
                path: 'chat',
                name: 'StaffSupportChat',
                component: () => import('@/views/staff/SupportChat.vue'),
            },
            {
                path: 'community',
                name: 'StaffCommunityModeration',
                component: () => import('@/views/staff/CommunityModeration.vue'),
            },
            {
                path: 'student-list',
                alias: 'students',
                name: 'StaffStudentList',
                component: () => import('@/views/staff/StudentList.vue'),
            },
            {
                path: 'settings',
                name: 'StaffSettings',
                component: () => import('@/views/staff/Settings.vue'),
            },
        ],
    },
    // Admin Routes
    {
        path: '/admin',
        meta: { requiresAuth: true, role: 'admin' },
        children: [
            {
                path: '',
                redirect: '/admin/users',
            },
            {
                path: 'users',
                name: 'AdminUsers',
                component: () => import('@/views/admin/UserManagement.vue'),
            },
            {
                path: 'students',
                name: 'AdminStudents',
                component: () => import('@/views/admin/StudentManagement.vue'),
            },
            {
                path: 'students/:id/edit',
                name: 'AdminEditStudent',
                component: () => import('@/views/admin/EditStudent.vue'),
            },
            {
                path: 'registrations',
                name: 'AdminRegistrations',
                component: () => import('@/views/admin/RegistrationManagement.vue'),
            },
            {
                path: 'tickets',
                name: 'AdminTickets',
                component: () => import('@/views/admin/TicketManagement.vue'),
            },
            {
                path: 'seats',
                name: 'AdminSeats',
                component: () => import('@/views/admin/SeatManagement.vue'),
            },
            {
                path: 'seat-map-builder',
                name: 'AdminSeatMapBuilder',
                component: () => import('@/views/admin/SeatMapBuilder.vue'),
            },
            {
                path: 'gown-config',
                name: 'AdminGownConfig',
                component: () => import('@/views/admin/GownConfigBuilder.vue'),
            },
            {
                path: 'posts',
                name: 'AdminPosts',
                component: () => import('@/views/admin/PostManagement.vue'),
            },
            {
                path: 'settings',
                name: 'AdminSettings',
                component: () => import('@/views/admin/AdminSettings.vue'),
            },
            {
                path: 'audit-logs',
                name: 'AdminAuditLogs',
                component: () => import('@/views/admin/AuditLog.vue'),
            },

        ],
    },
    // MC Routes
    {
        path: '/mc',
        component: () => import('@/views/mc/MCLayout.vue'),
        meta: { requiresAuth: true, role: 'mc' },
        children: [
            {
                path: '',
                redirect: '/mc/dashboard',
            },
            {
                path: 'dashboard',
                name: 'MCDashboard',
                component: () => import('@/views/mc/Dashboard.vue'),
            },
            {
                path: 'students',
                name: 'MCStudentAttendance',
                component: () => import('@/views/mc/StudentAttendance.vue'),
            },
            {
                path: 'ceremony',
                name: 'MCCeremony',
                component: () => import('@/views/mc/CeremonyControl.vue'),
            },
            {
                path: 'chat',
                name: 'MCInternalChat',
                component: () => import('@/views/mc/InternalChat.vue'),
            },
            {
                path: 'lookup',
                name: 'MCLookup',
                component: () => import('@/views/mc/StudentLookup.vue'),
            },
            {
                path: 'settings',
                name: 'MCSettings',
                component: () => import('@/views/mc/MCSettings.vue'),
            },
        ],
    },
    // Legal Pages
    {
        path: '/terms',
        name: 'TermsAndConditions',
        component: () => import('@/views/public/TermsAndConditions.vue'),
    },
    {
        path: '/privacy',
        name: 'PrivacyPolicy',
        component: () => import('@/views/public/PrivacyPolicy.vue'),
    },
    // Public Live Screen
    {
        path: '/live',
        name: 'PublicLiveDisplay',
        component: () => import('@/views/live/PublicDisplay.vue'),
    },
    // 404 Not Found

    {
        path: '/:pathMatch(.*)*',
        name: 'NotFound',
        component: () => import('@/views/public/NotFound.vue'),
    },
];

const router = createRouter({
    history: createWebHistory(),
    routes,
});

// Navigation guard
router.beforeEach((to, from, next) => {
    const authStore = useAuthStore();

    // Prevent authenticated users from visiting login page
    if (to.path === '/login' && authStore.isAuthenticated) {
        const roleRedirectMap = {
            student: '/student/dashboard',
            staff: '/staff',
            admin: '/admin/users',
            mc: '/mc/dashboard',
        };
        return next(roleRedirectMap[authStore.userRole] || '/');
    }

    if (to.meta.requiresAuth) {
        if (!authStore.isAuthenticated) {
            next('/login');
        } else if (to.meta.role && authStore.userRole !== to.meta.role) {
            // Redirect to appropriate dashboard based on role
            const roleRedirectMap = {
                student: '/student/dashboard',
                staff: '/staff',
                admin: '/admin/users',
                mc: '/mc/dashboard',
            };
            next(roleRedirectMap[authStore.userRole] || '/');
        } else {
            next();
        }
    } else {
        next();
    }
});

// Update title and meta description dynamically for SEO
router.afterEach((to) => {
    // Determine the title
    const defaultTitle = 'Greenwich Ceremony';
    document.title = to.meta.title || defaultTitle;

    // Determine the description
    const defaultDescription = 'Official portal for Greenwich University graduation ceremony. Register, book seats, and manage your ceremony journey.';
    const description = to.meta.description || defaultDescription;

    // Find or create meta description tag
    let metaDescription = document.querySelector('meta[name="description"]');
    if (!metaDescription) {
        metaDescription = document.createElement('meta');
        metaDescription.name = 'description';
        document.head.appendChild(metaDescription);
    }
    metaDescription.content = description;
});

export default router;
