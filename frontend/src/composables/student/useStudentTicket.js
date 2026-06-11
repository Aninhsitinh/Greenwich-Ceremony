import { ref, computed, onMounted, onUnmounted, watch } from 'vue';
import { useRouter } from 'vue-router';
import { useAuthStore } from '@/stores/auth';
import { useI18n } from 'vue-i18n';
import { useToast } from 'vue-toastification';
import api from '@/services/api';
import QRCodeStyling from 'qr-code-styling';

export function useStudentTicket() {
  const router = useRouter();
  const authStore = useAuthStore();
  const { t } = useI18n();
  const toast = useToast();

  const user = computed(() => authStore.user);

  // States
  const ticket = ref(null);
  const loading = ref(true);
  const generating = ref(false);
  const isDownloading = ref(false);
  const showStudio = ref(false);
  const settings = ref(null);
  const myBookings = ref([]);
  const isOnline = ref(navigator.onLine);
  const dynamicToken = ref(null);

  // QR Customization State
  const customQrImage = ref(localStorage.getItem('ticketCustomQrImage') || null);
  const customBgImage = ref(localStorage.getItem('ticketCustomBgImage') || null);
  const bgScale = ref(localStorage.getItem('ticketBgScale') || 'cover');
  const bgOpacity = ref(parseFloat(localStorage.getItem('ticketBgOpacity')) || 1.0);
  const qrShape = ref(localStorage.getItem('ticketQrShape') || 'square');
  const qrPattern = ref(localStorage.getItem('ticketQrPattern') || 'square');
  const qrColor = ref(localStorage.getItem('ticketQrColor') || '#000000');
  const qrBgColor = ref(localStorage.getItem('ticketQrBgColor') || '#ffffff');
  const borderStyle = ref(localStorage.getItem('ticketBorderStyle') || 'none');

  let qrCodeHelper = null;

  const ceremonyYear = computed(() => {
    return settings.value?.ceremonyDate ? new Date(settings.value.ceremonyDate).getFullYear() : new Date().getFullYear();
  });

  const formattedDate = computed(() => {
    if (!settings.value?.ceremonyDate) return 'TBA';
    return new Date(settings.value.ceremonyDate).toLocaleDateString('en-GB', {
      day: '2-digit', 
      month: '2-digit', 
      year: 'numeric'
    });
  });

  const formattedTime = computed(() => {
    if (!settings.value?.ceremonyDate) return 'TBA';
    return new Date(settings.value.ceremonyDate).toLocaleTimeString('en-US', {
      hour: 'numeric',
      minute: '2-digit',
      hour12: true
    });
  });

  const seatList = computed(() => {
    if (!myBookings.value.length) return ticket.value?.seatNumber || 'TBA';
    const studentSeats = myBookings.value.filter(b => b.seatType === 'student').map(b => b.seatNumber).sort();
    const guestSeats = myBookings.value.filter(b => b.seatType === 'guest').map(b => b.seatNumber).sort();

    let display = [];
    if (studentSeats.length) display.push(`My Seat: ${studentSeats.join(', ')}`);
    if (guestSeats.length) display.push(`Guest Seats: ${guestSeats.join(', ')}`);
    
    if (display.length === 0) return 'TBA';
    return display.join(' | ');
  });

  const shapeStyle = computed(() => {
    const style = {
      backgroundColor: customBgImage.value ? 'transparent' : '#ffffff',
    };

    switch (qrShape.value) {
      case 'circle':
        style.clipPath = 'circle(50% at 50% 50%)';
        break;
      case 'heart':
        const heartSvg = `url("data:image/svg+xml,%3Csvg viewBox='0 0 24 24' xmlns='http://www.w3.org/2000/svg'%3E%3Cpath d='M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z'/%3E%3C/svg%3E")`;
        style.maskImage = heartSvg;
        style.maskSize = 'contain';
        style.maskPosition = 'center';
        style.maskRepeat = 'no-repeat';
        
        style.webkitMaskImage = heartSvg;
        style.webkitMaskSize = 'contain';
        style.webkitMaskPosition = 'center';
        style.webkitMaskRepeat = 'no-repeat';
        
        delete style.clipPath;
        break;
      case 'hexagon':
        style.clipPath = 'polygon(50% 0%, 100% 25%, 100% 75%, 50% 100%, 0% 75%, 0% 25%)';
        break;
      default:
        style.borderRadius = '12px';
    }
    return style;
  });

  const initQrCode = (qrCodeContainerElement) => {
    if (!ticket.value || !qrCodeContainerElement) return;

    // Use dynamic token if online, otherwise fallback to static JSON structure
    const qrData = dynamicToken.value || JSON.stringify({
      ticketNumber: ticket.value.ticketNumber,
      userId: user.value.id,
      type: 'student'
    });

    qrCodeHelper = new QRCodeStyling({
      width: 200,
      height: 200,
      type: 'svg',
      data: qrData,
      image: customQrImage.value,
      dotsOptions: {
        color: qrColor.value,
        type: qrPattern.value
      },
      backgroundOptions: {
        color: customBgImage.value ? 'transparent' : '#ffffff',
      },
      imageOptions: {
        crossOrigin: 'anonymous',
        margin: 5,
        imageSize: 0.4
      },
      cornersSquareOptions: {
        type: qrPattern.value === 'dots' ? 'dot' : (qrPattern.value === 'rounded' ? 'extra-rounded' : 'square'),
        color: qrColor.value
      },
      cornersDotOptions: {
        type: qrPattern.value === 'dots' ? 'dot' : 'square',
        color: qrColor.value
      }
    });

    qrCodeContainerElement.innerHTML = '';
    qrCodeHelper.append(qrCodeContainerElement);
  };

  const updateQrCode = () => {
    if (!qrCodeHelper) return;
    
    const qrData = dynamicToken.value || JSON.stringify({
      ticketNumber: ticket.value.ticketNumber,
      userId: user.value.id,
      type: 'student'
    });

    qrCodeHelper.update({
      data: qrData,
      image: customQrImage.value,
      dotsOptions: {
        color: qrColor.value,
        type: qrPattern.value
      },
      backgroundOptions: {
        color: customBgImage.value ? 'transparent' : '#ffffff',
      },
      cornersSquareOptions: {
        type: qrPattern.value === 'dots' ? 'dot' : (qrPattern.value === 'rounded' ? 'extra-rounded' : (qrPattern.value === 'classy' ? 'extra-rounded' : 'square')),
        color: qrColor.value
      },
      cornersDotOptions: {
        type: qrPattern.value === 'dots' ? 'dot' : 'square',
        color: qrColor.value
      }
    });
  };

  watch([customQrImage, customBgImage, qrPattern, qrColor, qrBgColor, dynamicToken, borderStyle], () => {
    updateQrCode();
    
    if (customQrImage.value) localStorage.setItem('ticketCustomQrImage', customQrImage.value);
    else localStorage.removeItem('ticketCustomQrImage');

    if (customBgImage.value) localStorage.setItem('ticketCustomBgImage', customBgImage.value);
    else localStorage.removeItem('ticketCustomBgImage');
    
    localStorage.setItem('ticketQrPattern', qrPattern.value);
    localStorage.setItem('ticketQrColor', qrColor.value);
    localStorage.setItem('ticketQrBgColor', qrBgColor.value);
    localStorage.setItem('ticketBorderStyle', borderStyle.value);
  });

  const handleQrImageUpload = (event) => {
    const file = event.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (e) => {
        customQrImage.value = e.target.result;
      };
      reader.readAsDataURL(file);
    }
  };

  const handleBgImageUpload = (event) => {
    const file = event.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (e) => {
        customBgImage.value = e.target.result;
        bgScale.value = 'cover'; 
        qrBgColor.value = 'rgba(255, 255, 255, 0)'; 
        bgOpacity.value = 0.8; 
        
        localStorage.setItem('ticketCustomBgImage', e.target.result);
        localStorage.setItem('ticketBgScale', 'cover');
        localStorage.setItem('ticketBgOpacity', '0.8');
        localStorage.setItem('ticketQrBgColor', 'rgba(255, 255, 255, 0)');
      };
      reader.readAsDataURL(file);
    }
  };

  const removeQrImage = () => {
    customQrImage.value = null;
  };

  const removeBgImage = () => {
    customBgImage.value = null;
    qrBgColor.value = '#ffffff';
  };

  const resetQrStyle = () => {
    qrPattern.value = 'square';
    qrColor.value = '#000000';
    qrBgColor.value = '#ffffff';
    customQrImage.value = null;
    customBgImage.value = null;
    borderStyle.value = 'none';
  };

  const fetchSettings = async () => {
    try {
      const response = await api.get('/settings');
      if (response.data.success) {
        settings.value = response.data.data;
      }
    } catch (error) {
      console.error('Error fetching settings:', error);
    }
  };

  const fetchMyBookings = async () => {
    try {
      const response = await api.get('/seats/my-bookings');
      if (response.data.success) {
        myBookings.value = response.data.data.bookings || [];
      }
    } catch (error) {
      console.error('Error fetching bookings:', error);
    }
  };

  const fetchTicket = async () => {
    const cachedTicket = localStorage.getItem('offline_ticket');
    if (cachedTicket) {
      ticket.value = JSON.parse(cachedTicket);
      loading.value = false;
    } else {
      loading.value = true;
    }

    try {
      if (!isOnline.value) {
        loading.value = false;
        return;
      }

      const response = await api.get('/tickets/me');
      if (response.data.success && response.data.data.tickets) {
        const tickets = response.data.data.tickets;
        ticket.value = tickets.find(t => t.ticketType === 'student') || tickets[0];
        if (ticket.value) {
          localStorage.setItem('offline_ticket', JSON.stringify(ticket.value));
        }
      }
    } catch (error) {
      if (error.response?.status === 404) {
        ticket.value = null;
        localStorage.removeItem('offline_ticket');
      } else {
        console.log('No ticket found or offline error:', error);
        const cached = localStorage.getItem('offline_ticket');
        if (cached) {
          ticket.value = JSON.parse(cached);
        }
      }
    } finally {
      loading.value = false;
    }
  };

  const generateTicket = async () => {
    generating.value = true;
    try {
      const response = await api.post('/tickets/generate');
      if (response.data.success) {
        await fetchTicket();
        toast.success('Ticket generated successfully!');
      }
    } catch (error) {
      console.error('Error generating ticket:', error);
      toast.error(error.response?.data?.message || 'Failed to generate ticket');
    } finally {
      generating.value = false;
    }
  };

  const downloadTicket = async (ticketCardElement) => {
    if (!ticketCardElement) return;
    isDownloading.value = true;
    
    try {
      const html2canvas = (await import('html2canvas')).default;

      // Clone the ticket element so we can sanitize CSS without affecting the live UI
      const clone = ticketCardElement.cloneNode(true);
      clone.style.position = 'fixed';
      clone.style.top = '-99999px';
      clone.style.left = '-99999px';
      clone.style.zIndex = '-1';
      clone.style.pointerEvents = 'none';
      // Reset any 3D transforms that html2canvas can't render
      clone.style.transform = 'none';
      clone.style.transition = 'none';
      document.body.appendChild(clone);

      // Strip CSS properties that html2canvas v1.x cannot parse
      // (conic-gradient, backdrop-filter, mix-blend-mode, complex radial-gradients in bg-sparkles)
      const allDescendants = clone.querySelectorAll('*');
      const problematicProps = ['backdrop-filter', '-webkit-backdrop-filter', 'mix-blend-mode'];

      const sanitizeElement = (el) => {
        const cs = window.getComputedStyle(el);

        // Remove backdrop-filter, mix-blend-mode
        for (const prop of problematicProps) {
          if (cs.getPropertyValue(prop)) {
            el.style.setProperty(prop, 'none', 'important');
          }
        }

        // Replace conic-gradient or unsupported gradient functions in background/background-image
        const bg = cs.backgroundImage || '';
        if (bg.includes('conic-gradient')) {
          // Replace with a simple gold fallback for the badge
          el.style.backgroundImage = 'linear-gradient(135deg, #dfaf37, #b38728, #f9e49f, #dfaf37)';
        }

        // The sparkles layer uses complex multi-stop radial-gradients that crash the parser
        if (el.classList.contains('bg-sparkles') || el.classList.contains('animate-glitter')) {
          el.style.backgroundImage = 'none';
          el.style.opacity = '0';
        }

        // The holographic sheen layer with dynamic radial+linear gradients
        if (el.classList.contains('badge-specular-glow')) {
          el.style.backgroundImage = 'none';
          el.style.opacity = '0';
        }

        // Remove will-change (not needed for static screenshot)
        el.style.willChange = 'auto';
        el.style.transition = 'none';
        el.style.animation = 'none';
      };

      sanitizeElement(clone);
      allDescendants.forEach(sanitizeElement);

      // Also sanitize inline style backgrounds on direct children that use complex gradients  
      // (sheenStyle, glitterStyle are set via :style binding and appear as inline styles)
      const inlineStyleEls = clone.querySelectorAll('[style]');
      inlineStyleEls.forEach((el) => {
        const inlineStyle = el.getAttribute('style') || '';
        if (inlineStyle.includes('conic-gradient') || inlineStyle.includes('color-dodge')) {
          el.style.backgroundImage = 'none';
          el.style.background = 'transparent';
          el.style.mixBlendMode = 'normal';
        }
      });

      const canvas = await html2canvas(clone, {
        scale: 2,
        useCORS: true,
        backgroundColor: '#070b14',
        logging: false,
        removeContainer: false,
        // Ignore elements that are purely decorative overlays
        ignoreElements: (element) => {
          // Ignore the holographic sheen overlay and sparkle layers
          const style = window.getComputedStyle(element);
          if (style.mixBlendMode === 'color-dodge') return true;
          return false;
        }
      });

      // Clean up the clone
      document.body.removeChild(clone);
      
      const link = document.createElement('a');
      link.href = canvas.toDataURL('image/png', 1.0);
      link.download = `Greenwich_Ticket_${user.value?.studentId || 'Graduation'}.png`;
      link.click();
    } catch (error) {
      console.error('Download failed:', error);
      toast.error('Failed to download ticket. Please try taking a screenshot.');
    } finally {
      isDownloading.value = false;
    }
  };

  const deleteTicket = async () => {
    if (!ticket.value) return;
    toast.info('Please contact support to cancel your ticket.');
  };

  const fetchDynamicToken = async () => {
    if (!isOnline.value || !ticket.value) {
      dynamicToken.value = null;
      return;
    }
    try {
      const response = await api.get('/tickets/my-dynamic-token');
      if (response.data.success && response.data.data.token) {
        dynamicToken.value = response.data.data.token;
      }
    } catch (error) {
      // Silently handle 404 (no ticket on server) - not a real error
      if (error.response?.status !== 404) {
        console.error('Error fetching dynamic token:', error);
      }
      dynamicToken.value = null;
    }
  };

  const handleOnline = () => { isOnline.value = true; fetchTicket(); fetchDynamicToken(); };
  const handleOffline = () => { isOnline.value = false; dynamicToken.value = null; };

  // Watch dynamic token and update the QR image actively
  watch(dynamicToken, (newToken) => {
    if (newToken && qrCodeHelper) {
      updateQrCode();
    }
  });

  // Sync QR color with theme
  let themeObserver = null;
  let tokenPollInterval = null;

  const initListeners = (qrCodeContainerElement) => {
    const onlineHandler = () => handleOnline();
    window.addEventListener('online', onlineHandler);
    window.addEventListener('offline', handleOffline);

    // Initial fetch of dynamic token and render
    fetchDynamicToken().finally(() => {
      if (qrCodeContainerElement && ticket.value) {
        initQrCode(qrCodeContainerElement);
      }
    });

    // Start 30-second token polling interval
    tokenPollInterval = setInterval(fetchDynamicToken, 30000);

    themeObserver = new MutationObserver(() => {
      // Giữ QR code luôn có độ tương phản tối đa (dots đen trên nền trắng) để quét dễ dàng
      if (!localStorage.getItem('ticketQrColor')) {
        qrColor.value = '#000000';
      }
      if (!localStorage.getItem('ticketQrBgColor')) {
        qrBgColor.value = '#ffffff';
      }
    });
    themeObserver.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });

    return () => {
      window.removeEventListener('online', onlineHandler);
      window.removeEventListener('offline', handleOffline);
      if (themeObserver) themeObserver.disconnect();
      if (tokenPollInterval) {
        clearInterval(tokenPollInterval);
        tokenPollInterval = null;
      }
    };
  };

  // Navigation
  const navigation = computed(() => [
    { path: '/student/dashboard', icon: 'dashboard', label: t('student.nav_dashboard') },
    { path: '/student/profile', icon: 'person', label: t('student.nav_profile') },
    { path: '/student/ticket', icon: 'qr_code_2', label: t('student.nav_ticket') },
    { path: '/student/invitations', icon: 'mail', label: t('student.nav_invitations', 'Invitations') },
    { path: '/student/seat-booking', icon: 'event_seat', label: t('student.nav_seats') },
    { path: '/student/gown-collection', icon: 'checkroom', label: t('student.nav_gown') },
    { path: '/student/booking-confirmation', icon: 'payments', label: t('student.nav_payments') },
    { path: '/student/chat', icon: 'support_agent', label: t('student.nav_chat') }
  ]);

  const bottomNavigation = computed(() => [
    { path: '/student/dashboard', icon: 'dashboard', label: t('student.nav_home') },
    { path: '/student/ticket', icon: 'qr_code_2', label: t('student.nav_ticket_short') },
    { path: '/student/seat-booking', icon: 'event_seat', label: t('student.nav_seats_short') },
    { path: '/student/profile', icon: 'person', label: t('student.nav_profile') }
  ]);

  return {
    user,
    ticket,
    loading,
    generating,
    isDownloading,
    showStudio,
    settings,
    myBookings,
    isOnline,
    dynamicToken,
    customQrImage,
    customBgImage,
    bgScale,
    bgOpacity,
    qrShape,
    qrPattern,
    qrColor,
    qrBgColor,
    borderStyle,
    ceremonyYear,
    formattedDate,
    formattedTime,
    seatList,
    shapeStyle,
    generateTicket,
    downloadTicket,
    deleteTicket,
    handleQrImageUpload,
    handleBgImageUpload,
    removeQrImage,
    removeBgImage,
    resetQrStyle,
    initListeners,
    fetchTicket,
    fetchSettings,
    fetchMyBookings,
    navigation,
    bottomNavigation
  };
}
