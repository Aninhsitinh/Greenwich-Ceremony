import prisma from '../prisma.js';
import ExcelJS from 'exceljs';
import { formatResponse } from '../utils/helpers.js';

// Setup common style for headers
const styleHeader = (worksheet, headerRowIndex = 5) => {
    const row = worksheet.getRow(headerRowIndex);
    row.font = { name: 'Arial', family: 4, size: 12, bold: true, color: { argb: 'FFFFFFFF' } };
    row.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF003087' } }; // UoG Navy Blue
    row.alignment = { vertical: 'middle', horizontal: 'center' };
    row.height = 30;
    
    // Add borders to all cells in header
    row.eachCell((cell) => {
        cell.border = {
            top: { style: 'thin' },
            left: { style: 'thin' },
            bottom: { style: 'thin' },
            right: { style: 'thin' }
        };
    });
};

// Add University Branding to Excel
const addBranding = (worksheet, title, subtitle) => {
    worksheet.mergeCells('A1:F1');
    const titleCell = worksheet.getCell('A1');
    titleCell.value = 'UNIVERSITY OF GREENWICH (VIETNAM)';
    titleCell.font = { name: 'Arial', size: 16, bold: true, color: { argb: 'FF003087' } };
    titleCell.alignment = { horizontal: 'left', vertical: 'middle' };

    worksheet.mergeCells('A2:F2');
    const reportTitleCell = worksheet.getCell('A2');
    reportTitleCell.value = title;
    reportTitleCell.font = { name: 'Arial', size: 14, bold: true };
    reportTitleCell.alignment = { horizontal: 'left', vertical: 'middle' };

    worksheet.mergeCells('A3:F3');
    const subtitleCell = worksheet.getCell('A3');
    subtitleCell.value = subtitle;
    subtitleCell.font = { name: 'Arial', size: 11, italic: true, color: { argb: 'FF666666' } };
    subtitleCell.alignment = { horizontal: 'left', vertical: 'middle' };
};

// @desc    Export list of unreturned gowns
// @route   GET /api/admin/export/gowns
// @access  Private (Admin)
export const exportUnreturnedGowns = async (req, res, next) => {
    try {
        const unreturnedGowns = await prisma.gownCollection.findMany({
            where: {
                status: {
                    in: ['collected', 'pending', 'scheduled'] // Anything not returned
                },
                user: { campus: req.user.campus }
            },
            include: {
                user: {
                    select: { fullName: true, studentId: true, phone: true, email: true, major: true }
                }
            },
            orderBy: { scheduledDate: 'asc' }
        });

        const workbook = new ExcelJS.Workbook();
        workbook.creator = 'System';
        workbook.created = new Date();

        const worksheet = workbook.addWorksheet('Unreturned Gowns');

        // Branding
        addBranding(
            worksheet, 
            'UNRETURNED GOWNS REPORT', 
            `Generated on: ${new Date().toLocaleString('vi-VN')} | Total Records: ${unreturnedGowns.length}`
        );

        // Columns Definition
        worksheet.columns = [
            { header: 'No.', key: 'index', width: 5 },
            { header: 'Student ID', key: 'studentId', width: 15 },
            { header: 'Full Name', key: 'fullName', width: 30 },
            { header: 'Major', key: 'major', width: 15 },
            { header: 'Phone', key: 'phone', width: 15 },
            { header: 'Status', key: 'status', width: 15 },
            { header: 'Deposit Paid', key: 'depositPaid', width: 15 },
            { header: 'Scheduled Date', key: 'scheduledDate', width: 20 },
        ];

        // Apply Header Styles
        styleHeader(worksheet, 5);

        // Add Data Rows
        unreturnedGowns.forEach((gown, index) => {
            const row = worksheet.addRow({
                index: index + 1,
                studentId: gown.user.studentId || 'N/A',
                fullName: gown.user.fullName || 'N/A',
                major: gown.user.major || 'N/A',
                phone: gown.user.phone || 'N/A',
                status: gown.status.toUpperCase(),
                depositPaid: gown.depositPaid ? 'YES' : 'NO',
                scheduledDate: gown.scheduledDate ? new Date(gown.scheduledDate).toLocaleDateString('vi-VN') : 'N/A'
            });

            // Styling data rows
            row.eachCell((cell) => {
                cell.border = {
                    top: { style: 'thin', color: { argb: 'FFEEEEEE' } },
                    left: { style: 'thin', color: { argb: 'FFEEEEEE' } },
                    bottom: { style: 'thin', color: { argb: 'FFEEEEEE' } },
                    right: { style: 'thin', color: { argb: 'FFEEEEEE' } }
                };
            });
            row.alignment = { vertical: 'middle', horizontal: 'left' };
            row.getCell('index').alignment = { horizontal: 'center' };
            row.getCell('status').font = { bold: true, color: { argb: gown.status === 'collected' ? 'FFD97706' : 'FFEF4444' } }; // Amber or Red
        });

        // Generate Buffer and send response
        const buffer = await workbook.xlsx.writeBuffer();

        res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
        res.setHeader('Content-Disposition', 'attachment; filename=Unreturned_Gowns_Report.xlsx');
        
        return res.send(buffer);
    } catch (error) {
        console.error('Error exporting unreturned gowns:', error);
        next(error);
    }
};

// @desc    Export financial report
// @route   GET /api/admin/export/finance
// @access  Private (Admin)
export const exportFinancialReport = async (req, res, next) => {
    try {
        const payments = await prisma.payment.findMany({
            where: {
                status: 'completed',
                user: { campus: req.user.campus }
            },
            include: {
                user: {
                    select: { fullName: true, studentId: true, major: true }
                }
            },
            orderBy: { createdAt: 'desc' }
        });

        const workbook = new ExcelJS.Workbook();
        workbook.creator = 'System';
        
        const worksheet = workbook.addWorksheet('Financial Report');

        // Calculate Totals
        const totalRevenue = payments.reduce((sum, p) => sum + p.amount, 0);

        // Branding
        addBranding(
            worksheet, 
            'FINANCIAL SUMMARY REPORT', 
            `Generated on: ${new Date().toLocaleString('vi-VN')} | Total Revenue: ${totalRevenue.toLocaleString('vi-VN')} VND`
        );

        // Columns Definition
        worksheet.columns = [
            { header: 'No.', key: 'index', width: 5 },
            { header: 'Transaction ID', key: 'transactionId', width: 25 },
            { header: 'Date', key: 'date', width: 20 },
            { header: 'Student ID', key: 'studentId', width: 15 },
            { header: 'Full Name', key: 'fullName', width: 30 },
            { header: 'Payment Type', key: 'paymentType', width: 20 },
            { header: 'Method', key: 'method', width: 15 },
            { header: 'Amount (VND)', key: 'amount', width: 20 },
        ];

        // Apply Header Styles
        styleHeader(worksheet, 5);

        // Add Data Rows
        payments.forEach((payment, index) => {
            const row = worksheet.addRow({
                index: index + 1,
                transactionId: payment.transactionId || 'N/A',
                date: new Date(payment.createdAt).toLocaleString('vi-VN'),
                studentId: payment.user?.studentId || 'N/A',
                fullName: payment.user?.fullName || 'N/A',
                paymentType: payment.paymentType.replace(/_/g, ' ').toUpperCase(),
                method: payment.paymentMethod.toUpperCase(),
                amount: payment.amount
            });

            // Styling data rows
            row.eachCell((cell) => {
                cell.border = {
                    top: { style: 'thin', color: { argb: 'FFEEEEEE' } },
                    left: { style: 'thin', color: { argb: 'FFEEEEEE' } },
                    bottom: { style: 'thin', color: { argb: 'FFEEEEEE' } },
                    right: { style: 'thin', color: { argb: 'FFEEEEEE' } }
                };
            });
            row.alignment = { vertical: 'middle', horizontal: 'left' };
            row.getCell('index').alignment = { horizontal: 'center' };
            row.getCell('amount').numFmt = '#,##0'; // Format as currency without decimal
            row.getCell('amount').font = { bold: true, color: { argb: 'FF10B981' } }; // Green
        });

        // Add Summary Row
        const summaryRow = worksheet.addRow({
            method: 'TOTAL REVENUE:',
            amount: totalRevenue
        });
        summaryRow.font = { bold: true, size: 12 };
        summaryRow.getCell('amount').numFmt = '#,##0';
        summaryRow.getCell('amount').font = { bold: true, color: { argb: 'FF003087' } };

        // Generate Buffer and send response
        const buffer = await workbook.xlsx.writeBuffer();

        res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
        res.setHeader('Content-Disposition', 'attachment; filename=Financial_Report.xlsx');
        
        return res.send(buffer);
    } catch (error) {
        console.error('Error exporting financial report:', error);
        next(error);
    }
};
