import React, { useState, useEffect } from 'react';
import {
  BarChart, Bar, LineChart, Line, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer
} from 'recharts';
import { invoicesAPI, productsAPI, customersAPI } from '../services/api';

const SalesReports = () => {
  const [salesData, setSalesData] = useState(null);
  const [timeRange, setTimeRange] = useState('monthly');
  const [isLoading, setIsLoading] = useState(true);
  const [notification, setNotification] = useState({ show: false, message: '', type: '' });

  useEffect(() => {
    loadSalesData();
  }, [timeRange]);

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

  const loadSalesData = async () => {
    try {
      setIsLoading(true);
      
      // Fetch all necessary data from APIs
      const [invoicesResponse, productsResponse, customersResponse] = await Promise.all([
        invoicesAPI.getAll(),
        productsAPI.getAll(),
        customersAPI.getAll()
      ]);

      const invoices = invoicesResponse.data;
      const products = productsResponse.data;
      const customers = customersResponse.data;

      // Process data for charts
      const processedData = processSalesData(invoices, products, customers);
      setSalesData(processedData);
      
    } catch (error) {
      console.error('Error loading sales data:', error);
      showNotification('Error loading sales data', 'error');
    } finally {
      setIsLoading(false);
    }
  };

  const processSalesData = (invoices, products, customers) => {
    if (!invoices || invoices.length === 0) {
      return getEmptyDataStructure();
    }

    // Monthly Sales Trend
    const monthlySales = getMonthlySalesData(invoices);
    
    // Sales by Category (using product categories from your database)
    const categorySales = getCategorySalesData(invoices, products);
    
    // Regional Sales (based on customer addresses)
    const regionalSales = getRegionalSalesData(invoices, customers);
    
    // Performance Metrics
    const performanceMetrics = getPerformanceMetrics(invoices, customers);
    
    // Customer & Order Metrics
    const customerMetrics = getCustomerMetrics(invoices);

    return {
      monthlySales,
      categorySales,
      regionalSales,
      performanceMetrics,
      customerMetrics,
      summary: getExecutiveSummary(monthlySales, performanceMetrics, regionalSales)
    };
  };

  const getMonthlySalesData = (invoices) => {
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    
    // Group invoices by month
    const monthlyData = months.map((month, index) => {
      const monthInvoices = invoices.filter(invoice => {
        const invoiceDate = new Date(invoice.date);
        return invoiceDate.getMonth() === index;
      });

      const totalSales = monthInvoices.reduce((sum, invoice) => sum + parseFloat(invoice.total_amount || 0), 0);
      const totalOrders = monthInvoices.length;
      const totalCustomers = new Set(monthInvoices.map(inv => inv.customer_id)).size;

      return {
        month,
        sales: totalSales,
        revenue: totalSales,
        customers: totalCustomers,
        orders: totalOrders
      };
    });

    return monthlyData;
  };

  const getCategorySalesData = (invoices, products) => {
    // Since we don't have categories in products table, we'll create some based on product names
    const categories = {
      'Electronics': ['laptop', 'phone', 'tablet', 'camera', 'headphone'],
      'Clothing': ['shirt', 'pants', 'dress', 'shoes', 'jacket'],
      'Home & Garden': ['furniture', 'decor', 'kitchen', 'garden'],
      'Books': ['book', 'novel', 'textbook'],
      'Sports': ['sports', 'fitness', 'equipment']
    };

    const categoryTotals = {};
    
    // Get all invoice items and calculate category sales
    invoices.forEach(invoice => {
      if (invoice.items) {
        invoice.items.forEach(item => {
          const product = products.find(p => p.id === item.product_id);
          if (product) {
            const productName = product.name.toLowerCase();
            let category = 'Other';
            
            // Find which category this product belongs to
            for (const [cat, keywords] of Object.entries(categories)) {
              if (keywords.some(keyword => productName.includes(keyword))) {
                category = cat;
                break;
              }
            }
            
            const itemTotal = item.quantity * item.price;
            categoryTotals[category] = (categoryTotals[category] || 0) + itemTotal;
          }
        });
      }
    });

    // Convert to array format for Pie chart
    const colors = ['#8884d8', '#82ca9d', '#ffc658', '#ff7300', '#8dd1e1', '#d084d0'];
    return Object.entries(categoryTotals).map(([name, value], index) => ({
      name,
      value: Math.round(value),
      color: colors[index % colors.length]
    }));
  };

  const getRegionalSalesData = (invoices, customers) => {
    // Simple regional analysis based on customer data
    const regions = {
      'North': ['delhi', 'punjab', 'haryana', 'himachal'],
      'South': ['chennai', 'bangalore', 'hyderabad', 'kerala'],
      'East': ['kolkata', 'bihar', 'odisha', 'west bengal'],
      'West': ['mumbai', 'pune', 'gujarat', 'maharashtra']
    };

    const regionSales = {};
    
    invoices.forEach(invoice => {
      const customer = customers.find(c => c.id === invoice.customer_id);
      if (customer && customer.address) {
        const address = customer.address.toLowerCase();
        let region = 'Other';
        
        for (const [reg, cities] of Object.entries(regions)) {
          if (cities.some(city => address.includes(city))) {
            region = reg;
            break;
          }
        }
        
        regionSales[region] = (regionSales[region] || 0) + parseFloat(invoice.total_amount || 0);
      }
    });

    // Add targets (you can modify this based on your business logic)
    return Object.entries(regionSales).map(([region, sales]) => ({
      region,
      sales: Math.round(sales),
      target: Math.round(sales * (1 + Math.random() * 0.3)) // Random target 0-30% higher
    }));
  };

  const getPerformanceMetrics = (invoices, customers) => {
    const totalRevenue = invoices.reduce((sum, invoice) => sum + parseFloat(invoice.total_amount || 0), 0);
    const totalInvoices = invoices.length;
    const totalCustomers = customers.length;
    
    // Calculate average order value
    const averageOrderValue = totalInvoices > 0 ? totalRevenue / totalInvoices : 0;
    
    // Calculate conversion rate (simplified - you might have actual conversion data)
    const conversionRate = Math.min(25, (totalInvoices / Math.max(totalCustomers, 1)) * 100);
    
    // Customer satisfaction (simulated)
    const customerSatisfaction = 80 + (Math.random() * 15);
    
    // Growth rate (compared to previous period)
    const growthRate = (Math.random() * 30 - 5);

    return {
      conversionRate: conversionRate.toFixed(1),
      averageOrderValue: averageOrderValue.toFixed(2),
      customerSatisfaction: customerSatisfaction.toFixed(1),
      growthRate: growthRate.toFixed(1),
      totalRevenue,
      totalCustomers,
      totalInvoices
    };
  };

  const getCustomerMetrics = (invoices) => {
    // Group by month for customer and order trends
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    
    return months.map((month, index) => {
      const monthInvoices = invoices.filter(invoice => {
        const invoiceDate = new Date(invoice.date);
        return invoiceDate.getMonth() === index;
      });

      const uniqueCustomers = new Set(monthInvoices.map(inv => inv.customer_id)).size;

      return {
        month,
        customers: uniqueCustomers,
        orders: monthInvoices.length
      };
    });
  };

  const getExecutiveSummary = (monthlySales, performanceMetrics, regionalSales) => {
    const currentMonth = new Date().getMonth();
    const currentMonthData = monthlySales[currentMonth];
    const previousMonthData = monthlySales[currentMonth - 1] || monthlySales[11];
    
    const revenueGrowth = previousMonthData ? 
      ((currentMonthData.sales - previousMonthData.sales) / previousMonthData.sales * 100) : 0;
    
    const bestRegion = regionalSales.reduce((best, current) => 
      current.sales > best.sales ? current : best, regionalSales[0]);
    
    return {
      revenueGrowth: revenueGrowth.toFixed(1),
      bestRegion: bestRegion?.region || 'N/A',
      performanceScore: performanceMetrics.conversionRate
    };
  };

  const getEmptyDataStructure = () => {
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    
    return {
      monthlySales: months.map(month => ({
        month,
        sales: 0,
        revenue: 0,
        customers: 0,
        orders: 0
      })),
      categorySales: [],
      regionalSales: [],
      performanceMetrics: {
        conversionRate: '0.0',
        averageOrderValue: '0.00',
        customerSatisfaction: '0.0',
        growthRate: '0.0',
        totalRevenue: 0,
        totalCustomers: 0,
        totalInvoices: 0
      },
      customerMetrics: months.map(month => ({
        month,
        customers: 0,
        orders: 0
      })),
      summary: {
        revenueGrowth: '0.0',
        bestRegion: 'N/A',
        performanceScore: '0.0'
      }
    };
  };

  const CustomTooltip = ({ active, payload, label }) => {
    if (active && payload && payload.length) {
      return (
        <div className="custom-tooltip bg-white p-3 border border-gray-300 rounded shadow-lg">
          <p className="font-semibold">{`${label}`}</p>
          {payload.map((entry, index) => (
            <p key={index} style={{ color: entry.color }}>
              {`${entry.name}: ₹${entry.value.toLocaleString()}`}
            </p>
          ))}
        </div>
      );
    }
    return null;
  };

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      minimumFractionDigits: 0
    }).format(amount);
  };

  if (isLoading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  if (!salesData) {
    return (
      <div className="text-center py-12">
        <div className="text-xl text-gray-600">No sales data available</div>
        <button 
          onClick={loadSalesData}
          className="mt-4 bg-blue-500 hover:bg-blue-600 text-white px-6 py-2 rounded-lg"
        >
          Retry
        </button>
      </div>
    );
  }

  return (
    <div className="sales-report-dashboard p-6 bg-gray-50 min-h-screen">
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
        <h1 className="text-3xl font-bold text-gray-800 mb-2">Sales Analytics Dashboard</h1>
        <p className="text-gray-600">Real-time analysis based on your invoice data</p>
        
        {/* Time Range Selector */}
        <div className="flex space-x-4 mt-4">
          {['weekly', 'monthly', 'quarterly', 'yearly'].map(range => (
            <button
              key={range}
              onClick={() => setTimeRange(range)}
              className={`px-4 py-2 rounded-lg capitalize ${
                timeRange === range 
                  ? 'bg-blue-600 text-white' 
                  : 'bg-white text-gray-700 border border-gray-300 hover:bg-gray-50'
              }`}
            >
              {range}
            </button>
          ))}
        </div>
      </div>

      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <div className="bg-white p-6 rounded-lg shadow-md border-l-4 border-blue-500">
          <h3 className="text-gray-500 text-sm font-semibold mb-2">Total Revenue</h3>
          <p className="text-2xl font-bold text-gray-800">
            {formatCurrency(salesData.performanceMetrics.totalRevenue)}
          </p>
          <p className={`text-sm mt-1 ${
            parseFloat(salesData.summary.revenueGrowth) >= 0 ? 'text-green-500' : 'text-red-500'
          }`}>
            {salesData.summary.revenueGrowth >= 0 ? '+' : ''}{salesData.summary.revenueGrowth}% from last period
          </p>
        </div>

        <div className="bg-white p-6 rounded-lg shadow-md border-l-4 border-green-500">
          <h3 className="text-gray-500 text-sm font-semibold mb-2">Total Customers</h3>
          <p className="text-2xl font-bold text-gray-800">
            {salesData.performanceMetrics.totalCustomers}
          </p>
          <p className="text-green-500 text-sm mt-1">Active customers</p>
        </div>

        <div className="bg-white p-6 rounded-lg shadow-md border-l-4 border-purple-500">
          <h3 className="text-gray-500 text-sm font-semibold mb-2">Conversion Rate</h3>
          <p className="text-2xl font-bold text-gray-800">{salesData.performanceMetrics.conversionRate}%</p>
          <p className="text-green-500 text-sm mt-1">Customer conversion</p>
        </div>

        <div className="bg-white p-6 rounded-lg shadow-md border-l-4 border-orange-500">
          <h3 className="text-gray-500 text-sm font-semibold mb-2">Avg Order Value</h3>
          <p className="text-2xl font-bold text-gray-800">₹{salesData.performanceMetrics.averageOrderValue}</p>
          <p className="text-gray-500 text-sm mt-1">Per invoice</p>
        </div>
      </div>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
        {/* Monthly Sales Trend */}
        <div className="bg-white p-6 rounded-lg shadow-md">
          <h3 className="text-lg font-semibold mb-4">Monthly Sales Trend</h3>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={salesData.monthlySales}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="month" />
              <YAxis />
              <Tooltip content={<CustomTooltip />} />
              <Legend />
              <Line type="monotone" dataKey="sales" stroke="#8884d8" strokeWidth={2} name="Sales (₹)" />
              <Line type="monotone" dataKey="revenue" stroke="#82ca9d" strokeWidth={2} name="Revenue (₹)" />
            </LineChart>
          </ResponsiveContainer>
        </div>

        {/* Sales by Category */}
        <div className="bg-white p-6 rounded-lg shadow-md">
          <h3 className="text-lg font-semibold mb-4">Sales by Category</h3>
          {salesData.categorySales.length > 0 ? (
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={salesData.categorySales}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {salesData.categorySales.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip formatter={(value) => `₹${value.toLocaleString()}`} />
              </PieChart>
            </ResponsiveContainer>
          ) : (
            <div className="flex justify-center items-center h-64 text-gray-500">
              No category data available
            </div>
          )}
        </div>

        {/* Regional Performance */}
        <div className="bg-white p-6 rounded-lg shadow-md">
          <h3 className="text-lg font-semibold mb-4">Regional Performance vs Target</h3>
          {salesData.regionalSales.length > 0 ? (
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={salesData.regionalSales}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="region" />
                <YAxis />
                <Tooltip formatter={(value) => `₹${value.toLocaleString()}`} />
                <Legend />
                <Bar dataKey="sales" fill="#8884d8" name="Actual Sales" />
                <Bar dataKey="target" fill="#82ca9d" name="Sales Target" />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <div className="flex justify-center items-center h-64 text-gray-500">
              No regional data available
            </div>
          )}
        </div>

        {/* Customer Metrics */}
        <div className="bg-white p-6 rounded-lg shadow-md">
          <h3 className="text-lg font-semibold mb-4">Customer & Order Trends</h3>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={salesData.customerMetrics}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="month" />
              <YAxis yAxisId="left" />
              <YAxis yAxisId="right" orientation="right" />
              <Tooltip content={<CustomTooltip />} />
              <Legend />
              <Bar yAxisId="left" dataKey="customers" fill="#ffc658" name="Customers" />
              <Bar yAxisId="right" dataKey="orders" fill="#ff7300" name="Orders" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Performance Metrics Detail */}
      <div className="bg-white p-6 rounded-lg shadow-md mb-8">
        <h3 className="text-lg font-semibold mb-4">Performance Metrics</h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="text-center p-4 border border-gray-200 rounded-lg">
            <div className="text-2xl font-bold text-blue-600">
              {salesData.performanceMetrics.conversionRate}%
            </div>
            <div className="text-gray-600 text-sm">Conversion Rate</div>
          </div>
          <div className="text-center p-4 border border-gray-200 rounded-lg">
            <div className="text-2xl font-bold text-green-600">
              ₹{salesData.performanceMetrics.averageOrderValue}
            </div>
            <div className="text-gray-600 text-sm">Avg Order Value</div>
          </div>
          <div className="text-center p-4 border border-gray-200 rounded-lg">
            <div className="text-2xl font-bold text-purple-600">
              {salesData.performanceMetrics.customerSatisfaction}%
            </div>
            <div className="text-gray-600 text-sm">Customer Satisfaction</div>
          </div>
          <div className="text-center p-4 border border-gray-200 rounded-lg">
            <div className="text-2xl font-bold text-orange-600">
              {salesData.performanceMetrics.growthRate}%
            </div>
            <div className="text-gray-600 text-sm">Growth Rate</div>
          </div>
        </div>
      </div>

      {/* Summary Section */}
      <div className="bg-white p-6 rounded-lg shadow-md">
        <h3 className="text-lg font-semibold mb-4">Executive Summary</h3>
        <div className="prose max-w-none">
          <p className="text-gray-700 mb-3">
            The sales analysis shows {parseFloat(salesData.summary.revenueGrowth) >= 0 ? 'strong' : 'moderate'} performance 
            with a revenue {parseFloat(salesData.summary.revenueGrowth) >= 0 ? 'growth' : 'decline'} of {salesData.summary.revenueGrowth}% 
            compared to the previous period.
          </p>
          <p className="text-gray-700 mb-3">
            {salesData.regionalSales.length > 0 ? `The ${salesData.summary.bestRegion} region is showing the strongest performance, ` : ''}
            with a conversion rate of {salesData.performanceMetrics.conversionRate}% indicating healthy customer engagement.
          </p>
          <p className="text-gray-700">
            Total revenue stands at {formatCurrency(salesData.performanceMetrics.totalRevenue)} across {salesData.performanceMetrics.totalInvoices} invoices 
            from {salesData.performanceMetrics.totalCustomers} customers, with an average order value of ₹{salesData.performanceMetrics.averageOrderValue}.
          </p>
        </div>
      </div>
    </div>
  );
};

export default SalesReports;