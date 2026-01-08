import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';

/**
 * Generate a PDF payment report for landlords
 * @param {Object} options - Report options
 * @param {Array} options.payments - List of payment transactions (formatted payments)
 * @param {Object} options.paymentReport - Payment report summary from API
 * @param {Object} options.user - Current user info
 * @returns {void} - Downloads the PDF
 */
export function generatePaymentReport({ payments = [], paymentReport = {}, user = {} }) {
  const doc = new jsPDF('p', 'mm', 'a4');
  const pageWidth = doc.internal.pageSize.getWidth();
  
  // Colors
  const primaryColor = [124, 58, 237]; // Purple
  const textDark = [30, 41, 59]; // Slate-800
  const textLight = [100, 116, 139]; // Slate-500
  const greenColor = [16, 185, 129]; // Green
  const amberColor = [245, 158, 11]; // Amber
  const redColor = [239, 68, 68]; // Red
  
  // Helper function to format currency
  const formatCurrency = (amount) => {
    if (amount == null || isNaN(amount)) return '0 ₫';
    return new Intl.NumberFormat('vi-VN', {
      style: 'currency',
      currency: 'VND',
      maximumFractionDigits: 0,
    }).format(amount);
  };

  // Helper function to format date
  const formatDate = (dateString) => {
    if (!dateString) return '-';
    let cleanDate = dateString;
    if (typeof dateString === 'string') {
      cleanDate = dateString.replace(/(\.\d{3})\d+/, '$1');
    }
    const date = new Date(cleanDate);
    if (isNaN(date.getTime())) return '-';
    return date.toLocaleDateString('en-GB', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      timeZone: 'UTC',
    });
  };

  // Helper to truncate text
  const truncate = (text, maxLen = 20) => {
    if (!text) return '-';
    return text.length > maxLen ? text.substring(0, maxLen - 2) + '..' : text;
  };

  const today = new Date().toLocaleDateString('en-GB', {
    day: '2-digit',
    month: 'long',
    year: 'numeric',
  });

  let yPos = 20;
  
  // Get payments from API response
  const recentPayments = paymentReport?.recentPayments || [];
  const upcomingPayments = paymentReport?.upcomingPayments || [];

  // ========== HEADER ==========
  doc.setFillColor(...primaryColor);
  doc.rect(0, 0, pageWidth, 40, 'F');
  
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(24);
  doc.setFont('helvetica', 'bold');
  doc.text('RentMate', 14, 18);
  
  doc.setFontSize(12);
  doc.setFont('helvetica', 'normal');
  doc.text('Payment Report', 14, 28);
  
  doc.setFontSize(10);
  doc.text(`Generated: ${today}`, pageWidth - 14, 18, { align: 'right' });
  if (user?.fullName || user?.email) {
    doc.text(`Landlord: ${user.fullName || user.email}`, pageWidth - 14, 28, { align: 'right' });
  }

  yPos = 55;

  // ========== SUMMARY SECTION ==========
  doc.setTextColor(...textDark);
  doc.setFontSize(14);
  doc.setFont('helvetica', 'bold');
  doc.text('Revenue Summary', 14, yPos);
  yPos += 10;

  // Summary boxes - 2 rows of 2 for better spacing
  const summaryData = [
    { label: 'Total Received', value: formatCurrency(paymentReport?.totalReceived || 0), color: greenColor },
    { label: 'Pending', value: formatCurrency(paymentReport?.totalPending || 0), color: amberColor },
    { label: 'Overdue', value: formatCurrency(paymentReport?.totalOverdue || 0), color: redColor },
    { label: 'Total Invoices', value: (paymentReport?.totalInvoiceCount || 0).toString(), color: primaryColor },
  ];

  const boxWidth = (pageWidth - 28 - 10) / 2; // 2 boxes per row
  const boxHeight = 22;
  
  summaryData.forEach((item, index) => {
    const row = Math.floor(index / 2);
    const col = index % 2;
    const xPos = 14 + (col * (boxWidth + 10));
    const boxYPos = yPos + (row * (boxHeight + 5));
    
    // Box background
    doc.setFillColor(248, 250, 252); // Slate-50
    doc.roundedRect(xPos, boxYPos, boxWidth, boxHeight, 2, 2, 'F');
    
    // Label
    doc.setTextColor(...textLight);
    doc.setFontSize(9);
    doc.setFont('helvetica', 'normal');
    doc.text(item.label, xPos + 5, boxYPos + 8);
    
    // Value - truncate if too long
    doc.setTextColor(...item.color);
    doc.setFontSize(11);
    doc.setFont('helvetica', 'bold');
    const displayValue = item.value.length > 18 ? item.value.substring(0, 16) + '..' : item.value;
    doc.text(displayValue, xPos + 5, boxYPos + 17);
  });

  yPos += (boxHeight * 2) + 20;

  // ========== INVOICE STATISTICS ==========
  doc.setTextColor(...textDark);
  doc.setFontSize(14);
  doc.setFont('helvetica', 'bold');
  doc.text('Invoice Statistics', 14, yPos);
  yPos += 8;

  const invoiceStats = [
    ['Paid Invoices', (paymentReport?.paidInvoiceCount || 0).toString()],
    ['Unpaid Invoices', (paymentReport?.unpaidInvoiceCount || 0).toString()],
    ['Overdue Invoices', (paymentReport?.overdueInvoiceCount || 0).toString()],
  ];

  autoTable(doc, {
    startY: yPos,
    head: [['Category', 'Count']],
    body: invoiceStats,
    theme: 'grid',
    headStyles: {
      fillColor: primaryColor,
      textColor: [255, 255, 255],
      fontStyle: 'bold',
      fontSize: 10,
    },
    bodyStyles: {
      textColor: textDark,
      fontSize: 10,
    },
    alternateRowStyles: {
      fillColor: [248, 250, 252],
    },
    margin: { left: 14, right: 14 },
    tableWidth: 'auto',
  });

  yPos = doc.lastAutoTable.finalY + 15;

  // ========== RECENT PAYMENTS TABLE ==========
  if (recentPayments.length > 0 || payments.length > 0) {
    // Check if we need a new page
    if (yPos > 200) {
      doc.addPage();
      yPos = 20;
    }

    doc.setTextColor(...textDark);
    doc.setFontSize(14);
    doc.setFont('helvetica', 'bold');
    doc.text('Recent Payments', 14, yPos);
    yPos += 8;

    // Use API recentPayments or formatted payments
    const paymentsToShow = recentPayments.length > 0 ? recentPayments : payments;
    
    const tableData = paymentsToShow.slice(0, 15).map((payment) => [
      formatDate(payment.paidDate || payment.date || payment.createdAt),
      truncate(payment.tenantName || payment.sender?.fullName || '-', 18),
      truncate(payment.propertyTitle || payment.property?.title || '-', 18),
      payment.invoiceId ? `INV-${payment.invoiceId.substring(0, 8)}` : '-',
      formatCurrency(payment.amount),
      (payment.status || 'paid').toUpperCase(),
    ]);

    autoTable(doc, {
      startY: yPos,
      head: [['Paid Date', 'Tenant', 'Property', 'Invoice', 'Amount', 'Status']],
      body: tableData,
      theme: 'grid',
      headStyles: {
        fillColor: primaryColor,
        textColor: [255, 255, 255],
        fontStyle: 'bold',
        fontSize: 9,
        cellPadding: 3,
      },
      bodyStyles: {
        textColor: textDark,
        fontSize: 8,
        cellPadding: 2,
        overflow: 'linebreak',
      },
      alternateRowStyles: {
        fillColor: [248, 250, 252],
      },
      columnStyles: {
        0: { cellWidth: 25 }, // Paid Date
        1: { cellWidth: 32 }, // Tenant
        2: { cellWidth: 32 }, // Property
        3: { cellWidth: 30 }, // Invoice
        4: { cellWidth: 30, halign: 'right' }, // Amount
        5: { cellWidth: 20, halign: 'center' }, // Status
      },
      margin: { left: 14, right: 14 },
      tableWidth: 'wrap',
    });

    yPos = doc.lastAutoTable.finalY + 10;
  }

  // ========== UPCOMING PAYMENTS TABLE ==========
  if (upcomingPayments.length > 0) {
    // Check if we need a new page
    if (yPos > 200) {
      doc.addPage();
      yPos = 20;
    }

    doc.setTextColor(...textDark);
    doc.setFontSize(14);
    doc.setFont('helvetica', 'bold');
    doc.text('Upcoming Payments', 14, yPos);
    yPos += 8;

    const upcomingTableData = upcomingPayments.slice(0, 15).map((payment) => {
      const dueDate = new Date(payment.dueDate);
      const today = new Date();
      const isOverdue = dueDate < today && payment.status !== 'paid';
      
      return [
        formatDate(payment.dueDate),
        payment.invoiceId ? `INV-${payment.invoiceId.substring(0, 8)}` : '-',
        payment.leaseId ? `LEASE-${payment.leaseId.substring(0, 6)}` : '-',
        formatCurrency(payment.amount),
        isOverdue ? 'OVERDUE' : (payment.status || 'pending').toUpperCase(),
      ];
    });

    autoTable(doc, {
      startY: yPos,
      head: [['Due Date', 'Invoice', 'Lease', 'Amount', 'Status']],
      body: upcomingTableData,
      theme: 'grid',
      headStyles: {
        fillColor: amberColor,
        textColor: [255, 255, 255],
        fontStyle: 'bold',
        fontSize: 9,
        cellPadding: 3,
      },
      bodyStyles: {
        textColor: textDark,
        fontSize: 8,
        cellPadding: 2,
        overflow: 'linebreak',
      },
      alternateRowStyles: {
        fillColor: [255, 251, 235], // Amber-50
      },
      columnStyles: {
        0: { cellWidth: 30 }, // Due Date
        1: { cellWidth: 40 }, // Invoice
        2: { cellWidth: 40 }, // Lease
        3: { cellWidth: 35, halign: 'right' }, // Amount
        4: { cellWidth: 25, halign: 'center' }, // Status
      },
      margin: { left: 14, right: 14 },
      tableWidth: 'wrap',
      didParseCell: function(data) {
        if (data.section === 'body' && data.column.index === 4) {
          if (data.cell.raw === 'OVERDUE') {
            data.cell.styles.textColor = redColor;
            data.cell.styles.fontStyle = 'bold';
          }
        }
      },
    });

    yPos = doc.lastAutoTable.finalY + 5;
    
    if (upcomingPayments.length > 15) {
      doc.setTextColor(...textLight);
      doc.setFontSize(8);
      doc.text(`Showing 15 of ${upcomingPayments.length} upcoming payments`, 14, yPos);
    }
  }

  // ========== FOOTER ==========
  const pageCount = doc.internal.getNumberOfPages();
  for (let i = 1; i <= pageCount; i++) {
    doc.setPage(i);
    doc.setTextColor(...textLight);
    doc.setFontSize(8);
    doc.text(
      `Page ${i} of ${pageCount} | RentMate Payment Report | Generated on ${today}`,
      pageWidth / 2,
      doc.internal.pageSize.getHeight() - 10,
      { align: 'center' }
    );
  }

  // Download the PDF
  const fileName = `RentMate_Payment_Report_${new Date().toISOString().split('T')[0]}.pdf`;
  doc.save(fileName);
}

export default { generatePaymentReport };
