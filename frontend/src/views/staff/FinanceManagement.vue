<template>
  <ResponsiveLayout
    :navigation="navigation"
    :bottom-navigation="bottomNavigation"
    :page-title="$t('staff.finance_management', 'Finance Management')"
  >
    <ConfettiEffect ref="confettiRef" />
    <div class="min-h-screen bg-transparent pb-10">
      <!-- Main Content Flow -->
      <div class="w-full max-w-7xl mx-auto px-4 py-8 space-y-10">
        
        <!-- Hero Section -->
        <FinanceHero />

        <!-- Stats Cards -->
        <FinanceStats
          :refundDataLength="refundData.length"
          :refundedCount="refundedCount"
          :pendingCount="pendingCount"
          :pendingPaymentsCount="pendingPaymentsCount"
          :newSubmissionsAlert="newSubmissionsAlert"
          @dismiss-alert="newSubmissionsAlert = false"
        />

        <!-- Search & Filters -->
        <FinanceFilters
          v-model:searchQuery="searchQuery"
          v-model:filterStatus="filterStatus"
          :importingPayments="importingPayments"
          v-model:selectedIds="selectedIds"
          :processing="processing"
          @import-payment="handlePaymentImport"
          @bulk-refund="handleBulkRefund"
        />

        <!-- Refund Table -->
        <RefundTable
          :filteredRefunds="filteredRefunds"
          v-model:selectedIds="selectedIds"
          :isAllSelected="isAllSelected"
          :processingId="processingId"
          :formatCurrency="formatCurrency"
          :formatDate="formatDate"
          @toggle-select-all="toggleSelectAll"
          @view-invoice="openInvoiceModal"
          @confirm-refund="processSingleRefund"
        />
      </div>

      <!-- Invoice Detail Modal -->
      <InvoiceModal
        v-if="showInvoiceModal && selectedRegForInvoice"
        :selectedRegForInvoice="selectedRegForInvoice"
        :approvingPaymentId="approvingPaymentId"
        :formatCurrency="formatCurrency"
        :formatDate="formatDate"
        :getFileUrl="getFileUrl"
        @close="showInvoiceModal = false"
        @zoom-receipt="openReceiptLightbox"
        @approve="approvePayment"
        @reject="rejectPayment"
      />

      <!-- Receipt Lightbox (Full Screen Image Viewer) -->
      <div v-if="showReceiptLightbox" class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/90 backdrop-blur-md" style="z-index: 9999;" @click.self="showReceiptLightbox = false">
        <button @click="showReceiptLightbox = false" class="absolute top-6 right-6 p-3 bg-white/10 hover:bg-white/20 rounded-full text-white transition-colors z-10">
          <span class="material-symbols-outlined text-2xl">close</span>
        </button>
        <img :src="getFileUrl(lightboxImageUrl)" alt="Receipt Full View" class="max-w-full max-h-[90vh] object-contain rounded-2xl shadow-2xl" />
      </div>
    </div>
  </ResponsiveLayout>
</template>

<script setup>
import { onMounted, onUnmounted } from 'vue';
import { getFileUrl } from '@/services/api';
import { useStaffFinance } from '@/composables/staff/useStaffFinance';
import ResponsiveLayout from '@/components/common/ResponsiveLayout.vue';
import ConfettiEffect from '@/components/common/ConfettiEffect.vue';
import FinanceHero from '@/components/finance/FinanceHero.vue';
import FinanceStats from '@/components/finance/FinanceStats.vue';
import FinanceFilters from '@/components/finance/FinanceFilters.vue';
import RefundTable from '@/components/finance/RefundTable.vue';
import InvoiceModal from '@/components/finance/InvoiceModal.vue';

const {
  refundData,
  processing,
  importingPayments,
  processingId,
  searchQuery,
  filterStatus,
  selectedIds,
  showInvoiceModal,
  selectedRegForInvoice,
  pendingPaymentsCount,
  newSubmissionsAlert,
  confettiRef,
  showReceiptLightbox,
  lightboxImageUrl,
  approvingPaymentId,
  refundedCount,
  pendingCount,
  filteredRefunds,
  isAllSelected,
  toggleSelectAll,
  openInvoiceModal,
  openReceiptLightbox,
  approvePayment,
  rejectPayment,
  processSingleRefund,
  handleBulkRefund,
  handlePaymentImport,
  formatCurrency,
  formatDate,
  initListeners,
  navigation,
  bottomNavigation
} = useStaffFinance();

let cleanup = null;

onMounted(() => {
  cleanup = initListeners();
});

onUnmounted(() => {
  if (cleanup) cleanup();
});
</script>
