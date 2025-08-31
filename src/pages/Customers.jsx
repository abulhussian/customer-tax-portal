import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useData } from '../contexts/DataContext.jsx';
import { useAuth } from '../contexts/AuthContext.jsx';
import { usePermissions } from '../contexts/PermissionsContext.jsx';
import { useNotifications } from '../contexts/NotificationsContext.jsx';
import { customersAPI } from '../api/customers.js';
import { Search, Plus, Edit, FileText, Eye, Users } from 'lucide-react';
import { motion } from "framer-motion";
import { X, Trash2, MessageSquare, Loader2 } from "lucide-react";

export default function Customers() {
  const { user } = useAuth();
  const { can } = usePermissions();
  const { customers: contextCustomers, updateCustomers, addActivity } = useData();
  const { addNotification } = useNotifications();

  const [customers, setCustomers] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [editingStatus, setEditingStatus] = useState({});
  const [showCreateModal, setShowCreateModal] = useState(false);

  useEffect(() => {
    loadCustomers();
  }, [contextCustomers]);

  const loadCustomers = async () => {
    try {
      setIsLoading(true);
      
      // Demo data for the current user
      const demoCustomer = {
        id: 1,
        name: user?.name || "John Doe",
        email: user?.email || "john.doe@example.com",
        mobile: "+1-555-0123",
        ssn: "***-**-1234",
        status: "Active",
        documentsCount: 3,
        returnsCount: "Form 1040, Form 1065",
        ownerId: user?.id || 1,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      };
      
      setCustomers([demoCustomer]);
    } catch (error) {
      console.error('Error loading customers:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleStatusChange = async (customerId, newStatus, customerName) => {
    try {
      setEditingStatus({ ...editingStatus, [customerId]: true });
      
      // Update the demo customer status
      const updatedCustomers = customers.map(c => 
        c.id === customerId ? {...c, status: newStatus} : c
      );
      
      setCustomers(updatedCustomers);
      updateCustomers(updatedCustomers);

      addActivity({
        user: user.name,
        action: `Updated status to ${newStatus} for ${customerName}`,
        entityType: 'customer',
        entityId: customerId
      });

      await addNotification({
        title: 'Return Status Updated',
        body: `${customerName} status changed to ${newStatus}`,
        level: 'info',
        relatedEntity: { type: 'customer', id: customerId }
      });
    } catch (error) {
      console.error('Error updating status:', error);
    } finally {
      setEditingStatus({ ...editingStatus, [customerId]: false });
    }
  };

  const filteredCustomers = customers.filter(customer =>
    customer.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    customer.email.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const getStatusColor = (status) => {
    switch (status) {
      case 'Active': return 'bg-green-100 text-green-800';
      case 'Pending': return 'bg-yellow-100 text-yellow-800';
      case 'Inactive': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900">My Returns</h1>
        {can('action:customer.create') && (
          <button
            onClick={() => setShowCreateModal(true)}
            className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 transition-colors flex items-center"
          >
            <Plus className="w-4 h-4 mr-2" /> Add New Return
          </button>
        )}
      </div>

      {/* Search */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4">
        <div className="relative max-w-md">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
          <input
            type="text"
            placeholder="Search my returns..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10 pr-4 py-2 w-full border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
          />
        </div>
      </div>

      {/* Returns Table */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Return</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Documents</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Return Types</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Return Status</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {filteredCustomers.map((customer) => (
                <tr key={customer.id} className="hover:bg-gray-50 transition-colors">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div>
                      <div className="text-sm font-medium text-gray-900">{customer.name}</div>
                      <div className="text-sm text-gray-500">{customer.email}</div>
                      <div className="text-xs text-gray-400 mt-1">SSN: {customer.ssn}</div>
                      <div className="text-xs text-gray-400">Mobile: {customer.mobile}</div>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center">
                      <FileText className="w-4 h-4 text-gray-400 mr-2" />
                      <span className="text-sm text-gray-900">{customer.documentsCount} files</span>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className="text-sm text-gray-900">{customer.returnsCount}</span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    {can('action:customer.edit') ? (
                      <select
                        value={customer.status}
                        onChange={(e) => handleStatusChange(customer.id, e.target.value, customer.name)}
                        disabled={editingStatus[customer.id]}
                        className={`text-xs px-2 py-1 rounded-full border-0 ${getStatusColor(customer.status)} ${editingStatus[customer.id] ? 'opacity-50' : 'cursor-pointer'}`}
                      >
                        <option value="Active">Active</option>
                        <option value="Pending">Pending</option>
                        <option value="Inactive">Inactive</option>
                      </select>
                    ) : (
                      <span className={`inline-flex px-2 py-1 text-xs font-medium rounded-full ${getStatusColor(customer.status)}`}>
                        {customer.status}
                      </span>
                    )}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    <div className="flex items-center space-x-2">
                      <Link
                        to={`/returns/${customer.id}`}
                        className="text-blue-600 hover:text-blue-700 transition-colors"
                        title="View Details"
                      >
                        <Eye className="w-4 h-4" />
                      </Link>
                      {can('action:customer.edit') && (
                        <button
                          className="text-gray-600 hover:text-gray-700 transition-colors"
                          title="Edit Return"
                        >
                          <Edit className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {filteredCustomers.length === 0 && (
          <div className="text-center py-12">
            <Users className="mx-auto h-12 w-12 text-gray-400" />
            <h3 className="mt-2 text-sm font-medium text-gray-900">No returns found</h3>
            <p className="mt-1 text-sm text-gray-500">
              {searchTerm ? 'Try adjusting your search terms.' : 'Get started by adding a new return.'}
            </p>
          </div>
        )}
      </div>

      {/* ReturnFormModal */}
      {showCreateModal && <ReturnFormModal onClose={() => setShowCreateModal(false)} />}
    </div>
  );
}

/* ---------------- ReturnFormModal Component ---------------- */
function ReturnFormModal({ editingReturn = false, onClose }) {
  const [isOpen, setIsOpen] = useState(true);
  const [formData, setFormData] = useState({
    type: "",
    documents: [],
    notes: "",
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const [returns] = useState([
    {
      id: 1,
      title: "Form 1040",
      desc: "Individual Income Tax Return",
      date: "Aug 15, 2025",
      status: "In Progress",
      color: "blue",
    },
    {
      id: 2,
      title: "Form 1065",
      desc: "Partnership Income Tax Return",
      date: "Aug 10, 2025",
      status: "Submitted",
      color: "green",
    },
  ]);

  const handleClose = () => {
    setIsOpen(false);
    onClose();
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      handleClose();
    }, 1500);
  };

  const handleFileUpload = (e) => {
    const files = Array.from(e.target.files || []);
    const newDocs = files.map((file) => ({
      id: Date.now() + file.name,
      name: file.name,
      size: file.size,
      type: file.type.split("/")[1] || "file",
      uploadDate: new Date().toLocaleDateString(),
      comments: "",
    }));
    setFormData({ ...formData, documents: [...formData.documents, ...newDocs] });
  };

  const handleRemoveDocument = (id) => {
    setFormData({
      ...formData,
      documents: formData.documents.filter((doc) => doc.id !== id),
    });
  };

  const handleDocumentComment = (id, comment) => {
    setFormData({
      ...formData,
      documents: formData.documents.map((doc) =>
        doc.id === id ? { ...doc, comments: comment } : doc
      ),
    });
  };

  return (
    <>
      {/* ---- Return Cards Section ---- */}
      <div className="p-6 grid grid-cols-1 md:grid-cols-2 gap-6">
        {returns.map((item) => (
          <motion.div
            key={item.id}
            whileHover={{ scale: 1.02 }}
            className="p-6 bg-white border rounded-2xl shadow-md flex flex-col justify-between"
          >
            <div className="flex items-center gap-4">
              <div className={`w-12 h-12 flex items-center justify-center rounded-lg bg-${item.color}-100`}>
                <FileText className={`w-6 h-6 text-${item.color}-600`} />
              </div>
              <div>
                <h3 className="text-lg font-semibold">{item.title}</h3>
                <p className="text-sm text-gray-500">{item.desc}</p>
              </div>
            </div>
            <div className="mt-4 flex justify-between items-center">
              <span className="text-sm text-gray-500">Due: {item.date}</span>
              <span className={`px-3 py-1 text-xs font-medium rounded-full bg-${item.color}-100 text-${item.color}-600`}>
                {item.status}
              </span>
            </div>
          </motion.div>
        ))}
      </div>

      {/* ---- Modal Section ---- */}
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 bg-black/50"
            onClick={handleClose}
          />

          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            className="relative z-10 w-full max-w-4xl max-h-[90vh] overflow-y-auto"
          >
            <div className="bg-white rounded-2xl shadow-xl">
              {/* Header */}
              <div className="flex items-center justify-between p-6 border-b">
                <div>
                  <h2 className="text-xl font-semibold">
                    {editingReturn ? "Edit Tax Return" : "New Tax Return"}
                  </h2>
                  <p className="text-sm text-gray-500">
                    {editingReturn
                      ? "Update your tax return information"
                      : "Create a new tax return filing"}
                  </p>
                </div>
                <button
                  onClick={handleClose}
                  className="h-8 w-8 flex items-center justify-center rounded-full hover:bg-gray-100"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Body */}
              <div className="p-6 space-y-6">
                {error && (
                  <div className="p-3 rounded-lg bg-red-50 text-red-600 text-sm">
                    {error}
                  </div>
                )}

                <form onSubmit={handleSubmit} className="space-y-6">
                  {/* Return Type */}
                  <div>
                    <label className="block text-base font-medium mb-2">Return Type</label>
                    <div className="grid grid-cols-2 gap-4">
                      {[
                        { key: "1040", title: "Form 1040", desc: "Individual Income Tax Return", color: "blue" },
                        { key: "1065", title: "Form 1065", desc: "Partnership Income Tax Return", color: "green" },
                      ].map((opt) => (
                        <motion.div
                          key={opt.key}
                          whileHover={{ scale: 1.02 }}
                          whileTap={{ scale: 0.98 }}
                          className={`p-4 border-2 rounded-lg cursor-pointer transition ${
                            formData.type === opt.key
                              ? "border-blue-600 bg-blue-50"
                              : "border-gray-200 hover:border-gray-300"
                          }`}
                          onClick={() => setFormData({ ...formData, type: opt.key })}
                        >
                          <div className="flex items-center gap-3">
                            <div className={`w-10 h-10 rounded-lg flex items-center justify-center bg-${opt.color}-100`}>
                              <FileText className={`w-5 h-5 text-${opt.color}-600`} />
                            </div>
                            <div>
                              <h3 className="font-medium">{opt.title}</h3>
                              <p className="text-sm text-gray-500">{opt.desc}</p>
                            </div>
                          </div>
                        </motion.div>
                      ))}
                    </div>
                  </div>

                  {/* File Upload */}
                  <div>
                    <label className="block text-base font-medium mb-2">Documents</label>
                    <p className="text-sm text-gray-500 mb-2">
                      Upload supporting documents (PDF, Word, Images). Max size 10MB
                    </p>
                    <input
                      type="file"
                      multiple
                      onChange={handleFileUpload}
                      className="w-full border rounded-lg p-2 text-sm"
                    />

                    {formData.documents.length > 0 && (
                      <div className="mt-4 space-y-3">
                        <h4 className="font-medium text-gray-900">
                          Uploaded Documents ({formData.documents.length})
                        </h4>
                        {formData.documents.map((doc) => (
                          <motion.div
                            key={doc.id}
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            className="p-4 border rounded-lg space-y-3"
                          >
                            <div className="flex items-center justify-between">
                              <div className="flex items-center gap-3">
                                <div className="w-10 h-10 bg-gray-100 flex items-center justify-center rounded-lg">
                                  <FileText className="w-5 h-5 text-gray-600" />
                                </div>
                                <div>
                                  <p className="font-medium">{doc.name}</p>
                                  <p className="text-xs text-gray-500">
                                    {(doc.size / 1024 / 1024).toFixed(2)} MB • Uploaded {doc.uploadDate}
                                  </p>
                                </div>
                              </div>
                              <div className="flex items-center gap-2">
                                <span className="px-2 py-1 text-xs border rounded">
                                  {doc.type.toUpperCase()}
                                </span>
                                <button
                                  type="button"
                                  onClick={() => handleRemoveDocument(doc.id)}
                                  className="text-red-600 hover:text-red-700"
                                >
                                  <Trash2 className="w-4 h-4" />
                                </button>
                              </div>
                            </div>

                            {/* Comment */}
                            <div className="flex items-start gap-2">
                              <MessageSquare className="w-4 h-4 text-gray-400 mt-1" />
                              <textarea
                                placeholder="Add comments about this document..."
                                value={doc.comments}
                                onChange={(e) =>
                                  handleDocumentComment(doc.id, e.target.value)
                                }
                                className="w-full border rounded-lg p-2 text-sm min-h-[60px]"
                              />
                            </div>
                          </motion.div>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Notes */}
                  <div>
                    <label className="block text-base font-medium mb-2">
                      Additional Notes
                    </label>
                    <textarea
                      value={formData.notes}
                      onChange={(e) =>
                        setFormData({ ...formData, notes: e.target.value })
                      }
                      className="w-full border rounded-lg p-2 text-sm min-h-[100px]"
                      placeholder="Add any additional notes..."
                    />
                  </div>

                  {/* Actions */}
                  <div className="flex gap-3 pt-4 border-t">
                    <button
                      type="button"
                      onClick={handleClose}
                      className="flex-1 py-2 px-4 border rounded-lg hover:bg-gray-50"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      disabled={loading}
                      className="flex-1 py-2 px-4 rounded-lg bg-blue-600 text-white hover:bg-blue-700 disabled:opacity-50"
                    >
                      {loading ? (
                        <span className="flex items-center justify-center gap-2">
                          <Loader2 className="w-4 h-4 animate-spin" />
                          {editingReturn ? "Updating..." : "Creating..."}
                        </span>
                      ) : (
                        <>{editingReturn ? "Update Return" : "Create Return"}</>
                      )}
                    </button>
                  </div>
                </form>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </>
  );
}