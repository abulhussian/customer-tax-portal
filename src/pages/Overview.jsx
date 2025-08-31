import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useData } from '../contexts/DataContext.jsx';
import { useAuth } from '../contexts/AuthContext.jsx';
import { 
  FileText, 
  Receipt, 
  CreditCard, 
  FolderOpen,
  Plus,
  Upload,
  Eye,
  TrendingUp,
  BarChart3
} from 'lucide-react';
import { formatDistanceToNow } from '../utils/dateUtils.js';
import { motion } from 'framer-motion';

export default function Overview() {
  const { user } = useAuth();
  const { customers, taxReturns, invoices, payments, activities } = useData();
  const [stats, setStats] = useState({});

  useEffect(() => {
    // Calculate statistics for the current user only
    const userCustomers = customers.filter(c => c.ownerId === user?.id);
    const userTaxReturns = taxReturns.filter(r => r.customerId === user?.id);
    const userInvoices = invoices.filter(i => i.customerId === user?.id);
    const userPayments = payments.filter(p => p.customerId === user?.id);
    
    const totalInvoiceAmount = userInvoices.reduce((sum, inv) => sum + inv.total, 0);
    const totalPaymentsReceived = userPayments.filter(p => p.status === 'Completed')
      .reduce((sum, pay) => sum + pay.amount, 0);
    
    const returnsByStatus = userTaxReturns.reduce((acc, ret) => {
      acc[ret.status] = (acc[ret.status] || 0) + 1;
      return acc;
    }, {});

    setStats({
      totalInvoices: userInvoices.length,
      pendingInvoices: userInvoices.filter(i => i.status === 'Pending').length,
      totalPaymentsReceived,
      totalReturns: userTaxReturns.length,
      filedReturns: returnsByStatus['Filed Return'] || 0,
      inReviewReturns: returnsByStatus['In Review'] || 0,
      inPreparationReturns: returnsByStatus['In Preparation'] || 0,
      completedPayments: userPayments.filter(p => p.status === 'Completed').length,
      pendingPayments: userPayments.filter(p => p.status === 'Pending').length,
      refundedPayments: userPayments.filter(p => p.status === 'Refunded').length,
      // totalDocuments: userCustomers.reduce((sum, c) => sum + (c.documentsCount || 0), 0) // Commented for future use
    });
  }, [customers, taxReturns, invoices, payments, user?.id]);

  const statCards = [
    {
      title: 'My Tax Returns',
      value: stats.totalReturns || 0,
      subtitle: `${stats.filedReturns || 0} filed, ${stats.inReviewReturns || 0} in review`,
      icon: FileText,
      color: 'blue',
      link: '/returns',
      linkText: 'View Returns'
    },
    {
      title: 'My Invoices',
      value: stats.totalInvoices || 0,
      subtitle: `${stats.pendingInvoices || 0} pending payment`,
      icon: Receipt,
      color: 'purple',
      link: '/invoices',
      linkText: 'View Invoices'
    },
    {
      title: 'My Payments',
      value: `$${(stats.totalPaymentsReceived || 0).toLocaleString()}`,
      subtitle: `${stats.completedPayments || 0} completed, ${stats.pendingPayments || 0} pending`,
      icon: CreditCard,
      color: 'green',
      link: '/payments',
      linkText: 'View Payments'
    },
    // {
    //   title: 'My Documents',
    //   value: stats.totalDocuments || 0,
    //   subtitle: 'Uploaded files',
    //   icon: FolderOpen,
    //   color: 'orange',
    //   link: '/dashboard/documents',
    //   linkText: 'Manage Documents'
    // }
  ];

  // Filter activities for current user only
  const userActivities = activities.filter(activity => 
    activity.user === user?.name || activity.entityId === user?.id
  );

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">
            Welcome back, {user?.name}
          </h1>
          <p className="text-gray-600">Here's what's happening with your tax portal today.</p>
        </div>
        <div className="hidden md:flex items-center gap-2 text-blue-600">
          <TrendingUp className="w-5 h-5" />
          <span className="text-sm font-medium">Dashboard Overview</span>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {statCards.map((card) => {
          const IconComponent = card.icon;
          
          return (
            <motion.div 
              key={card.title} 
              className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 hover:shadow-md transition-all duration-200"
              whileHover={{ y: -2 }}
            >
              <div className="flex items-center justify-between mb-4">
                <div className={`p-3 rounded-xl bg-${card.color}-100`}>
                  <IconComponent className={`w-6 h-6 text-${card.color}-600`} />
                </div>
              </div>
              <div className="mb-4">
                <p className="text-sm font-medium text-gray-600">{card.title}</p>
                <p className="text-2xl font-bold text-gray-900 mt-1">{card.value}</p>
                <p className="text-sm text-gray-500 mt-2">{card.subtitle}</p>
              </div>
              <Link
                to={card.link}
                className={`text-${card.color}-600 hover:text-${card.color}-700 text-sm font-medium flex items-center gap-1 transition-colors`}
              >
                {card.linkText}
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                </svg>
              </Link>
            </motion.div>
          );
        })}
      </div>

      {/* Quick Actions Card */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
        className="bg-gradient-to-r from-blue-50 to-indigo-50 rounded-xl shadow-sm border border-blue-100 overflow-hidden"
      >
        <div className="border-b border-blue-200 px-6 py-4 bg-white">
          <h2 className="text-lg font-semibold text-gray-900">Quick Actions</h2>
          <p className="text-sm text-gray-600">Common tasks to get you started</p>
        </div>
        <div className="p-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Link
              to="/returns"
              className="h-auto p-4 flex flex-col items-center gap-2 bg-white border border-blue-200 rounded-lg hover:border-blue-300 hover:shadow-md transition-all"
            >
              <Plus className="w-6 h-6 text-blue-600" />
              <span className="font-medium text-gray-900">New Tax Return</span>
              <span className="text-xs text-gray-500 text-center">Start a new filing process</span>
            </Link>

            {/* Document Upload - Commented for future use */}
            {/* <Link
              to="/dashboard/documents"
              className="h-auto p-4 flex flex-col items-center gap-2 bg-white border border-green-200 rounded-lg hover:border-green-300 hover:shadow-md transition-all"
            >
              <Upload className="w-6 h-6 text-green-600" />
              <span className="font-medium text-gray-900">Upload Documents</span>
              <span className="text-xs text-gray-500 text-center">Add supporting files</span>
            </Link> */}

            <Link
              to="/invoices"
              className="h-auto p-4 flex flex-col items-center gap-2 bg-white border border-purple-200 rounded-lg hover:border-purple-300 hover:shadow-md transition-all"
            >
              <Eye className="w-6 h-6 text-purple-600" />
              <span className="font-medium text-gray-900">View Invoices</span>
              <span className="text-xs text-gray-500 text-center">Check payment status</span>
            </Link>

            <Link
              to="/payments"
              className="h-auto p-4 flex flex-col items-center gap-2 bg-white border border-green-200 rounded-lg hover:border-green-300 hover:shadow-md transition-all"
            >
              <CreditCard className="w-6 h-6 text-green-600" />
              <span className="font-medium text-gray-900">Payment History</span>
              <span className="text-xs text-gray-500 text-center">View transactions</span>
            </Link>
          </div>
        </div>
      </motion.div>

      {/* Two Column Layout - Returns Summary and Recent Activities */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Returns Summary */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-2">
              <BarChart3 className="w-5 h-5 text-blue-600" />
              <h2 className="text-lg font-semibold text-gray-900">Tax Returns Summary</h2>
            </div>
            <Link 
              to="/returns" 
              className="text-blue-600 hover:text-blue-700 text-sm font-medium transition-colors"
            >
              View All →
            </Link>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="text-center p-4 bg-blue-50 rounded-lg border border-blue-100">
              <div className="text-2xl font-bold text-blue-600">{stats.totalReturns || 0}</div>
              <div className="text-sm text-gray-600 mt-1">Total Returns</div>
            </div>
            <div className="text-center p-4 bg-green-50 rounded-lg border border-green-100">
              <div className="text-2xl font-bold text-green-600">{stats.filedReturns || 0}</div>
              <div className="text-sm text-gray-600 mt-1">Filed</div>
            </div>
            <div className="text-center p-4 bg-yellow-50 rounded-lg border border-yellow-100">
              <div className="text-2xl font-bold text-yellow-600">{stats.inReviewReturns || 0}</div>
              <div className="text-sm text-gray-600 mt-1">In Review</div>
            </div>
            <div className="text-center p-4 bg-orange-50 rounded-lg border border-orange-100">
              <div className="text-2xl font-bold text-orange-600">{stats.inPreparationReturns || 0}</div>
              <div className="text-sm text-gray-600 mt-1">In Preparation</div>
            </div>
          </div>
        </div>

        {/* Recent Activities */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-2">
              <FileText className="w-5 h-5 text-gray-600" />
              <h2 className="text-lg font-semibold text-gray-900">Recent Activities</h2>
            </div>
            <Link 
              to="/dashboard/activity-logs" 
              className="text-blue-600 hover:text-blue-700 text-sm font-medium transition-colors"
            >
              View All →
            </Link>
          </div>
          <div className="space-y-4 max-h-80 overflow-y-auto">
            {userActivities.slice(0, 5).map((activity) => {
              const getIcon = () => {
                switch (activity.entityType) {
                  case 'return': return <FileText className="w-4 h-4 text-blue-600" />;
                  case 'invoice': return <Receipt className="w-4 h-4 text-purple-600" />;
                  case 'payment': return <CreditCard className="w-4 h-4 text-green-600" />;
                  case 'customer': return <FileText className="w-4 h-4 text-orange-600" />;
                  default: return <FileText className="w-4 h-4 text-gray-600" />;
                }
              };

              const getNavigationPath = () => {
                switch (activity.entityType) {
                  case 'returns': return '/returns';
                  case 'return': return '/returns';
                  case 'invoice': return '/invoices';
                  case 'payment': return '/payments';
                  default: return '#';
                }
              };

              return (
                <Link
                  key={activity.id}
                  to={getNavigationPath()}
                  className="flex items-center space-x-3 p-3 hover:bg-gray-50 rounded-lg transition-colors border border-gray-100"
                >
                  <div className="p-2 bg-gray-100 rounded-lg">
                    {getIcon()}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-gray-900 truncate">{activity.action}</p>
                    <p className="text-xs text-gray-500 mt-1">
                      by {activity.user} • {formatDistanceToNow(new Date(activity.timestamp))} ago
                    </p>
                  </div>
                </Link>
              );
            })}
            {userActivities.length === 0 && (
              <div className="text-center py-8 text-gray-500">
                <p className="text-sm">No recent activities found</p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Quick Links to Main Pages */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-lg font-semibold text-gray-900">Quick Access</h2>
          <div className="w-8 h-8 bg-blue-100 rounded-lg flex items-center justify-center">
            <TrendingUp className="w-4 h-4 text-blue-600" />
          </div>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Link
            to="/returns"
            className="p-4 border border-gray-200 rounded-lg hover:border-blue-300 hover:bg-blue-50 transition-all group"
          >
            <div className="flex items-center gap-3">
              <div className="p-2 bg-blue-100 rounded-lg group-hover:bg-blue-200 transition-colors">
                <FileText className="w-5 h-5 text-blue-600" />
              </div>
              <div>
                <h3 className="font-semibold text-gray-900">Tax Returns</h3>
                <p className="text-sm text-gray-500">Manage your tax filings</p>
              </div>
            </div>
          </Link>

          <Link
            to="/invoices"
            className="p-4 border border-gray-200 rounded-lg hover:border-purple-300 hover:bg-purple-50 transition-all group"
          >
            <div className="flex items-center gap-3">
              <div className="p-2 bg-purple-100 rounded-lg group-hover:bg-purple-200 transition-colors">
                <Receipt className="w-5 h-5 text-purple-600" />
              </div>
              <div>
                <h3 className="font-semibold text-gray-900">Invoices</h3>
                <p className="text-sm text-gray-500">View and pay invoices</p>
              </div>
            </div>
          </Link>

          <Link
            to="/payments"
            className="p-4 border border-gray-200 rounded-lg hover:border-green-300 hover:bg-green-50 transition-all group"
          >
            <div className="flex items-center gap-3">
              <div className="p-2 bg-green-100 rounded-lg group-hover:bg-green-200 transition-colors">
                <CreditCard className="w-5 h-5 text-green-600" />
              </div>
              <div>
                <h3 className="font-semibold text-gray-900">Payments</h3>
                <p className="text-sm text-gray-500">Payment history & status</p>
              </div>
            </div>
          </Link>
        </div>
      </div>
    </div>
  );
}