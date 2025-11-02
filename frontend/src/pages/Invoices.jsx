import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { invoicesAPI } from '../services/api';
import jsPDF from 'jspdf';

const Invoices = () => {
  const [invoices, setInvoices] = useState([]);
  const [loading, setLoading] = useState(false);
  const [downloadingId, setDownloadingId] = useState(null);
  const [notification, setNotification] = useState({ show: false, message: '', type: '' });

  useEffect(() => {
    loadInvoices();
  }, []);

  // Auto-hide notification after 3 seconds
  useEffect(() => {
    if (notification.show) {
      const timer = setTimeout(() => {
        setNotification({ show: false, message: '', type: '' });
      }, 3000);
      return () => clearTimeout(timer);
    }
  }, [notification.show]);

  const showNotification = (message, type = 'success') => {
    setNotification({ show: true, message, type });
  };

  const loadInvoices = async () => {
    try {
      setLoading(true);
      const response = await invoicesAPI.getAll();
      setInvoices(response.data);
    } catch (error) {
      console.error('Error loading invoices:', error);
      showNotification('Error loading invoices', 'error');
    } finally {
      setLoading(false);
    }
  };

  const generateInvoicePDF = async (invoice) => {
    try {
      setDownloadingId(invoice.id);
      
      // Fetch complete invoice details with items
      const invoiceResponse = await invoicesAPI.getById(invoice.id);
      const invoiceData = invoiceResponse.data;

      // Create new PDF document
      const pdf = new jsPDF();
      
      // Set PDF properties
      pdf.setProperties({
        title: `Invoice #${invoiceData.id}`,
        subject: `Invoice for ${invoiceData.customer_name}`,
        creator: 'BillMaster',
        author: 'BillMaster Invoice System'
      });

      // Colors
      const primaryColor = [59, 130, 246]; // Blue-500
      const secondaryColor = [107, 114, 128]; // Gray-500
      const accentColor = [16, 185, 129]; // Green-500

      // Add header with gradient background
      pdf.setFillColor(...primaryColor);
      pdf.rect(0, 0, 210, 40, 'F');
      
      // Company logo and name
      pdf.setTextColor(255, 255, 255);
      pdf.setFontSize(24);
      pdf.setFont('helvetica', 'bold');
      pdf.text('BILLMASTER', 105, 20, { align: 'center' });
      
      pdf.setFontSize(10);
      pdf.setFont('helvetica', 'normal');
      pdf.text('Professional Invoice Management System', 105, 28, { align: 'center' });

      // Invoice title and number
      pdf.setFontSize(18);
      pdf.setTextColor(...primaryColor);
      pdf.text('TAX INVOICE', 20, 60);

      pdf.setFontSize(12);
      pdf.setTextColor(...secondaryColor);
      pdf.text(`Invoice #: ${invoiceData.id}`, 20, 70);
      pdf.text(`Invoice Date: ${new Date(invoiceData.date).toLocaleDateString('en-IN')}`, 20, 76);

      // Two column layout - Company and Customer details
      const leftColumn = 20;
      const rightColumn = 110;

      // Company details
      pdf.setFontSize(11);
      pdf.setTextColor(0, 0, 0);
      pdf.setFont('helvetica', 'bold');
      pdf.text('FROM:', leftColumn, 95);
      
      pdf.setFont('helvetica', 'normal');
      pdf.text('BillMaster Inc.', leftColumn, 103);
      pdf.text('123 Business Avenue', leftColumn, 109);
      pdf.text('Mumbai, Maharashtra 400001', leftColumn, 115);
      pdf.text('GSTIN: 27ABCDE1234F1Z5', leftColumn, 121);
      pdf.text('Phone: +91 98765 43210', leftColumn, 127);
      pdf.text('Email: billing@billmaster.com', leftColumn, 133);

      // Customer details
      pdf.setFont('helvetica', 'bold');
      pdf.text('BILL TO:', rightColumn, 95);
      
      pdf.setFont('helvetica', 'normal');
      pdf.text(invoiceData.customer_name, rightColumn, 103);
      if (invoiceData.email) pdf.text(invoiceData.email, rightColumn, 109);
      if (invoiceData.phone) pdf.text(invoiceData.phone, rightColumn, 115);
      if (invoiceData.address) {
        const addressLines = pdf.splitTextToSize(invoiceData.address, 80);
        pdf.text(addressLines, rightColumn, 121);
      }

      // Draw separator line
      pdf.setDrawColor(200, 200, 200);
      pdf.line(20, 145, 190, 145);

      // Invoice items table header
      pdf.setFillColor(...primaryColor);
      pdf.rect(20, 155, 170, 10, 'F');
      
      pdf.setTextColor(255, 255, 255);
      pdf.setFont('helvetica', 'bold');
      pdf.text('Description', 25, 162);
      pdf.text('Quantity', 120, 162);
      pdf.text('Unit Price', 140, 162);
      pdf.text('Amount', 170, 162, { align: 'right' });

      // Invoice items
      let yPosition = 172;
      pdf.setTextColor(0, 0, 0);
      pdf.setFont('helvetica', 'normal');
      
      let subtotal = 0;
      invoiceData.items.forEach((item, index) => {
        if (yPosition > 250) {
          pdf.addPage();
          yPosition = 20;
          
          // Add table header on new page
          pdf.setFillColor(...primaryColor);
          pdf.rect(20, yPosition, 170, 10, 'F');
          pdf.setTextColor(255, 255, 255);
          pdf.setFont('helvetica', 'bold');
          pdf.text('Description', 25, yPosition + 7);
          pdf.text('Quantity', 120, yPosition + 7);
          pdf.text('Unit Price', 140, yPosition + 7);
          pdf.text('Amount', 170, yPosition + 7, { align: 'right' });
          yPosition += 17;
          pdf.setTextColor(0, 0, 0);
          pdf.setFont('helvetica', 'normal');
        }
        
        const itemTotal = item.quantity * item.price;
        subtotal += itemTotal;
        
        // Alternate row colors
        if (index % 2 === 0) {
          pdf.setFillColor(248, 250, 252);
          pdf.rect(20, yPosition - 4, 170, 8, 'F');
        }
        
        const descriptionLines = pdf.splitTextToSize(item.product_name, 80);
        pdf.text(descriptionLines, 25, yPosition);
        pdf.text(item.quantity.toString(), 120, yPosition);
        pdf.text(`₹${parseFloat(item.price).toFixed(2)}`, 140, yPosition);
        pdf.text(`₹${itemTotal.toFixed(2)}`, 170, yPosition, { align: 'right' });
        
        yPosition += 8;
        if (descriptionLines.length > 1) {
          yPosition += (descriptionLines.length - 1) * 5;
        }
      });

      // Calculate totals
      const taxRate = 0.18; // 18% GST
      const taxAmount = subtotal * taxRate;
      const totalAmount = subtotal + taxAmount;

      // Summary section
      const summaryY = Math.max(yPosition + 20, 200);
      
      pdf.setDrawColor(200, 200, 200);
      pdf.line(120, summaryY - 10, 190, summaryY - 10);
      
      pdf.setFont('helvetica', 'normal');
      pdf.text('Subtotal:', 140, summaryY);
      pdf.text(`₹${subtotal.toFixed(2)}`, 170, summaryY, { align: 'right' });
      
      pdf.text(`GST (18%):`, 140, summaryY + 8);
      pdf.text(`₹${taxAmount.toFixed(2)}`, 170, summaryY + 8, { align: 'right' });
      
      pdf.setDrawColor(...primaryColor);
      pdf.line(120, summaryY + 15, 190, summaryY + 15);
      
      pdf.setFont('helvetica', 'bold');
      pdf.setTextColor(...primaryColor);
      pdf.text('TOTAL:', 140, summaryY + 25);
      pdf.text(`₹${totalAmount.toFixed(2)}`, 170, summaryY + 25, { align: 'right' });

      // Payment terms and notes
      const notesY = summaryY + 45;
      pdf.setFontSize(9);
      pdf.setTextColor(...secondaryColor);
      pdf.setFont('helvetica', 'bold');
      pdf.text('Payment Terms:', 20, notesY);
      pdf.setFont('helvetica', 'normal');
      pdf.text('Payment due within 30 days of invoice date.', 20, notesY + 6);
      
      pdf.setFont('helvetica', 'bold');
      pdf.text('Notes:', 20, notesY + 18);
      pdf.setFont('helvetica', 'normal');
      const noteLines = pdf.splitTextToSize('Thank you for your business. Please make payment to the account details mentioned below.', 80);
      pdf.text(noteLines, 20, notesY + 24);

      // Bank details
      const bankY = notesY + 40;
      pdf.setFont('helvetica', 'bold');
      pdf.text('Bank Transfer Details:', 20, bankY);
      pdf.setFont('helvetica', 'normal');
      pdf.text('Account Name: BillMaster Inc.', 20, bankY + 6);
      pdf.text('Bank: State Bank of India', 20, bankY + 12);
      pdf.text('Account No: 12345678901', 20, bankY + 18);
      pdf.text('IFSC Code: SBIN0000123', 20, bankY + 24);

      // Footer
      const footerY = 280;
      pdf.setDrawColor(200, 200, 200);
      pdf.line(20, footerY, 190, footerY);
      
      pdf.setFontSize(8);
      pdf.setTextColor(...secondaryColor);
      pdf.text('This is a computer-generated invoice and does not require a physical signature.', 105, footerY + 6, { align: 'center' });
      pdf.text('For any queries, please contact: support@billmaster.com | +91 98765 43210', 105, footerY + 12, { align: 'center' });
      pdf.text('BillMaster - Streamlining Your Business Finances', 105, footerY + 18, { align: 'center' });

      // Add page numbers if multiple pages
      const pageCount = pdf.internal.getNumberOfPages();
      for (let i = 1; i <= pageCount; i++) {
        pdf.setPage(i);
        pdf.setFontSize(8);
        pdf.setTextColor(...secondaryColor);
        pdf.text(`Page ${i} of ${pageCount}`, 105, 290, { align: 'center' });
      }

      // Save the PDF
      const fileName = `BillMaster_Invoice_${invoiceData.id}_${invoiceData.customer_name.replace(/\s+/g, '_')}.pdf`;
      pdf.save(fileName);

      showNotification(`Invoice #${invoiceData.id} downloaded successfully!`);
    } catch (error) {
      console.error('Error generating PDF:', error);
      showNotification('Error generating PDF invoice', 'error');
    } finally {
      setDownloadingId(null);
    }
  };

  const getStatusColor = (invoice) => {
    const invoiceDate = new Date(invoice.date);
    const today = new Date();
    const diffTime = today.getTime() - invoiceDate.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    
    if (diffDays <= 7) return 'bg-green-100 text-green-800 border border-green-200';
    if (diffDays <= 30) return 'bg-blue-100 text-blue-800 border border-blue-200';
    return 'bg-gray-100 text-gray-800 border border-gray-200';
  };

  const getStatusText = (invoice) => {
    const invoiceDate = new Date(invoice.date);
    const today = new Date();
    const diffTime = today.getTime() - invoiceDate.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    
    if (diffDays <= 7) return 'Recent';
    if (diffDays <= 30) return 'This Month';
    return 'Older';
  };

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      minimumFractionDigits: 2
    }).format(amount);
  };

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      {/* Notification Banner */}
      {notification.show && (
        <div className={`
          fixed top-4 right-4 z-50 max-w-sm transform transition-all duration-500
          ${notification.show ? 'translate-x-0 opacity-100' : 'translate-x-full opacity-0'}
        `}>
          <div className={`
            rounded-xl shadow-lg p-4 border-l-4
            ${notification.type === 'error' 
              ? 'bg-red-50 border-red-500 text-red-700' 
              : 'bg-green-50 border-green-500 text-green-700'
            }
          `}>
            <div className="flex items-center">
              <div className={`
                w-8 h-8 rounded-full flex items-center justify-center mr-3
                ${notification.type === 'error' ? 'bg-red-100' : 'bg-green-100'}
              `}>
                {notification.type === 'error' ? (
                  <svg className="w-5 h-5 text-red-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L4.082 16.5c-.77.833.192 2.5 1.732 2.5z" />
                  </svg>
                ) : (
                  <svg className="w-5 h-5 text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                  </svg>
                )}
              </div>
              <div className="flex-1">
                <p className="font-medium">{notification.message}</p>
              </div>
              <button
                onClick={() => setNotification({ show: false, message: '', type: '' })}
                className="ml-4 text-gray-400 hover:text-gray-600 transition-colors"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Invoices</h1>
        <p className="text-gray-600">Manage and track all your invoices</p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
        <div className="bg-white rounded-xl p-4 shadow-sm border-l-4 border-blue-500 transform transition-all duration-300 hover:scale-105">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Total Invoices</p>
              <p className="text-2xl font-bold text-gray-900">{invoices.length}</p>
            </div>
            <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
              <span className="text-blue-600 text-lg">🧾</span>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl p-4 shadow-sm border-l-4 border-green-500 transform transition-all duration-300 hover:scale-105">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Total Revenue</p>
              <p className="text-2xl font-bold text-gray-900">
                {formatCurrency(invoices.reduce((sum, invoice) => sum + parseFloat(invoice.total_amount || 0), 0))}
              </p>
            </div>
            <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center">
              <span className="text-green-600 text-lg">💰</span>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl p-4 shadow-sm border-l-4 border-purple-500 transform transition-all duration-300 hover:scale-105">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">This Month</p>
              <p className="text-2xl font-bold text-gray-900">
                {invoices.filter(invoice => {
                  const invoiceDate = new Date(invoice.date);
                  const today = new Date();
                  return invoiceDate.getMonth() === today.getMonth() && 
                         invoiceDate.getFullYear() === today.getFullYear();
                }).length}
              </p>
            </div>
            <div className="w-10 h-10 bg-purple-100 rounded-lg flex items-center justify-center">
              <span className="text-purple-600 text-lg">📅</span>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl p-4 shadow-sm border-l-4 border-orange-500 transform transition-all duration-300 hover:scale-105">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Recent</p>
              <p className="text-2xl font-bold text-gray-900">
                {invoices.filter(invoice => {
                  const invoiceDate = new Date(invoice.date);
                  const today = new Date();
                  const diffTime = today.getTime() - invoiceDate.getTime();
                  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
                  return diffDays <= 7;
                }).length}
              </p>
            </div>
            <div className="w-10 h-10 bg-orange-100 rounded-lg flex items-center justify-center">
              <span className="text-orange-600 text-lg">🆕</span>
            </div>
          </div>
        </div>
      </div>

      <div className="flex justify-between items-center mb-6">
        <div className="text-sm text-gray-500">
          Showing {invoices.length} invoices
        </div>
        <Link
          to="/create-invoice"
          className="bg-blue-500 hover:bg-blue-600 text-white px-6 py-3 rounded-lg font-medium transition-all duration-300 transform hover:scale-105 hover:shadow-lg flex items-center space-x-2"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
          </svg>
          <span>Create Invoice</span>
        </Link>
      </div>

      {/* Invoices Table */}
      <div className="bg-white rounded-2xl shadow-sm overflow-hidden transition-all duration-300 hover:shadow-md">
        {loading ? (
          <div className="flex justify-center items-center py-12">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500"></div>
          </div>
        ) : invoices.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                    Invoice Details
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                    Customer
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                    Date & Status
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                    Amount
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {invoices.map((invoice, index) => (
                  <tr 
                    key={invoice.id} 
                    className="hover:bg-gray-50 transition-all duration-200 group"
                    style={{ 
                      animation: `fadeInUp 0.5s ease-out ${index * 100}ms forwards`,
                      opacity: 0 
                    }}
                  >
                    <td className="px-6 py-4">
                      <div className="flex items-center">
                        <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center mr-4">
                          <span className="text-blue-600 font-semibold text-sm">#</span>
                        </div>
                        <div>
                          <div className="text-sm font-semibold text-gray-900">Invoice #{invoice.id}</div>
                          <div className="text-xs text-gray-500">
                            {formatCurrency(parseFloat(invoice.total_amount))}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="text-sm font-medium text-gray-900">{invoice.customer_name}</div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="text-sm text-gray-900">
                        {new Date(invoice.date).toLocaleDateString('en-IN', {
                          day: 'numeric',
                          month: 'short',
                          year: 'numeric'
                        })}
                      </div>
                      <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${getStatusColor(invoice)}`}>
                        {getStatusText(invoice)}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <div className="text-lg font-bold text-gray-900">
                        {formatCurrency(parseFloat(invoice.total_amount))}
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center space-x-2 opacity-0 group-hover:opacity-100 transition-opacity duration-200">
                        <Link
                          to={`/invoice/${invoice.id}`}
                          className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-all duration-200 transform hover:scale-110 flex items-center space-x-1"
                          title="View Invoice"
                        >
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                          </svg>
                          <span className="text-sm">View</span>
                        </Link>
                        <button
                          onClick={() => generateInvoicePDF(invoice)}
                          disabled={downloadingId === invoice.id}
                          className="p-2 text-green-600 hover:bg-green-50 rounded-lg transition-all duration-200 transform hover:scale-110 flex items-center space-x-1 disabled:opacity-50 disabled:cursor-not-allowed"
                          title="Download PDF Invoice"
                        >
                          {downloadingId === invoice.id ? (
                            <div className="w-4 h-4 border-2 border-green-600 border-t-transparent rounded-full animate-spin"></div>
                          ) : (
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                            </svg>
                          )}
                          <span className="text-sm">PDF</span>
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="text-center py-12">
            <div className="w-24 h-24 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <svg className="w-12 h-12 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
            </div>
            <h3 className="text-lg font-semibold text-gray-900 mb-2">No invoices yet</h3>
            <p className="text-gray-500 mb-4">Get started by creating your first invoice</p>
            <Link
              to="/create-invoice"
              className="bg-blue-500 hover:bg-blue-600 text-white px-6 py-3 rounded-lg font-medium transition-all duration-300 transform hover:scale-105"
            >
              Create Your First Invoice
            </Link>
          </div>
        )}
      </div>

      {/* Custom CSS for Animations */}
      <style jsx>{`
        @keyframes fadeInUp {
          from {
            opacity: 0;
            transform: translateY(20px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
      `}</style>
    </div>
  );
};

export default Invoices;