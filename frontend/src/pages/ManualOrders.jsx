import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  FaPlus,
  FaSearch,
  FaEdit,
  FaTrash,
  FaSyncAlt,
  FaTimes,
} from "react-icons/fa";

import {
  getManualOrders,
  updateManualOrder,
  deleteManualOrder,
} from "../services/manualOrderService";

const platforms = [
  "All Platforms",
  "Shopify",
  "Amazon",
  "Flipkart",
  "Myntra",
  "Meesho",
  "Ajio",
];

const initialEditForm = {
  orderId: "",
  customerName: "",
  customerPhone: "",
  customerEmail: "",
  orderDate: "",
  paymentMethod: "COD",
  paymentStatus: "Pending",
  orderStatus: "Pending",
  shippingCharge: 0,
  taxAmount: 0,
  discountAmount: 0,
  notes: "",
};

const ManualOrders = () => {
  const navigate = useNavigate();

  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [platform, setPlatform] = useState("All Platforms");
  const [search, setSearch] = useState("");
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");

  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(10);

  const [editingOrder, setEditingOrder] = useState(null);
  const [editForm, setEditForm] = useState(initialEditForm);
  const [saving, setSaving] = useState(false);

  const [deletingOrder, setDeletingOrder] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const fetchOrders = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await getManualOrders(
        platform === "All Platforms" ? undefined : platform,
      );

      const data = Array.isArray(response)
        ? response
        : response?.orders || response?.data?.orders || response?.data || [];

      setOrders(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error("Manual orders fetch error:", err);
      setError(err.response?.data?.message || "Unable to load manual orders.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, [platform]);

  const filteredOrders = useMemo(() => {
    return orders.filter((order) => {
      const searchText = search.toLowerCase();

      const matchesSearch =
        !searchText ||
        order.orderId?.toLowerCase().includes(searchText) ||
        order.customerName?.toLowerCase().includes(searchText) ||
        order.items?.some((item) =>
          item.productName?.toLowerCase().includes(searchText),
        );

      const orderDate = order.orderDate
        ? new Date(order.orderDate).toISOString().slice(0, 10)
        : "";

      const matchesFromDate = !fromDate || orderDate >= fromDate;
      const matchesToDate = !toDate || orderDate <= toDate;

      return matchesSearch && matchesFromDate && matchesToDate;
    });
  }, [orders, search, fromDate, toDate]);

  const totalPages = Math.max(
    1,
    Math.ceil(filteredOrders.length / itemsPerPage),
  );

  const paginatedOrders = filteredOrders.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage,
  );

  useEffect(() => {
    setCurrentPage(1);
  }, [search, fromDate, toDate, platform, itemsPerPage]);

  const formatDate = (date) => {
    if (!date) return "-";

    return new Date(date).toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  const formatAmount = (amount) =>
    `₹${Number(amount || 0).toLocaleString("en-IN", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })}`;

  const getStatusClass = (status) => {
    const value = status?.toLowerCase();

    if (["delivered", "paid", "verified"].includes(value)) {
      return "bg-green-100 text-green-700";
    }

    if (["cancelled", "rejected", "failed"].includes(value)) {
      return "bg-red-100 text-red-700";
    }

    if (["shipped", "processing"].includes(value)) {
      return "bg-blue-100 text-blue-700";
    }

    return "bg-yellow-100 text-yellow-700";
  };

  const openEditModal = (order) => {
    setEditingOrder(order);

    setEditForm({
      orderId: order.orderId || "",
      customerName: order.customerName || "",
      customerPhone: order.customerPhone || "",
      customerEmail: order.customerEmail || "",
      orderDate: order.orderDate
        ? new Date(order.orderDate).toISOString().slice(0, 10)
        : "",
      paymentMethod: order.paymentMethod || "COD",
      paymentStatus: order.paymentStatus || "Pending",
      orderStatus: order.orderStatus || "Pending",
      shippingCharge: order.shippingCharge || 0,
      taxAmount: order.taxAmount || 0,
      discountAmount: order.discountAmount || 0,
      notes: order.notes || "",
    });
  };

  const handleEditChange = (e) => {
    const { name, value } = e.target;

    setEditForm((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleUpdate = async (e) => {
    e.preventDefault();

    try {
      setSaving(true);

      await updateManualOrder(editingOrder.platform, editingOrder._id, {
        ...editingOrder,
        ...editForm,
        orderDate: editForm.orderDate
          ? new Date(`${editForm.orderDate}T00:00:00`).toISOString()
          : editingOrder.orderDate,
        shippingCharge: Number(editForm.shippingCharge),
        taxAmount: Number(editForm.taxAmount),
        discountAmount: Number(editForm.discountAmount),
      });

      setEditingOrder(null);
      await fetchOrders();

      alert("Manual order updated successfully.");
    } catch (err) {
      console.error("Manual order update error:", err);
      alert(err.response?.data?.message || "Unable to update manual order.");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!deletingOrder) return;

    try {
      setDeleting(true);

      await deleteManualOrder(deletingOrder.platform, deletingOrder._id);

      setDeletingOrder(null);
      await fetchOrders();

      alert("Manual order deleted successfully.");
    } catch (err) {
      console.error("Manual order delete error:", err);
      alert(err.response?.data?.message || "Unable to delete manual order.");
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="p-4 md:p-6 space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">Manual Orders</h1>
          <p className="text-sm text-gray-500 mt-1">
            View and manage manually entered marketplace orders.
          </p>
        </div>

        <div className="flex gap-2">
          <button
            onClick={fetchOrders}
            disabled={loading}
            className="flex items-center gap-2 px-4 py-2.5 border rounded-lg text-gray-700 hover:bg-gray-50"
          >
            <FaSyncAlt className={loading ? "animate-spin" : ""} />
            Refresh
          </button>

          <button
            onClick={() => navigate("/manual-order-entry")}
            className="flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#8F1729] text-white hover:bg-[#741322]"
          >
            <FaPlus />
            Add Manual Order
          </button>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white border rounded-xl p-4">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1">
              Platform
            </label>

            <select
              value={platform}
              onChange={(e) => setPlatform(e.target.value)}
              className="w-full border rounded-lg px-3 py-2.5 text-sm outline-none focus:border-[#8F1729]"
            >
              {platforms.map((item) => (
                <option
                  key={item}
                  value={item === "All Platforms" ? item : item}
                >
                  {item}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1">
              Search
            </label>

            <div className="relative">
              <FaSearch className="absolute left-3 top-3 text-gray-400" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Order ID, customer, product..."
                className="w-full border rounded-lg pl-9 pr-3 py-2.5 text-sm outline-none focus:border-[#8F1729]"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1">
              From Date
            </label>
            <input
              type="date"
              value={fromDate}
              onChange={(e) => setFromDate(e.target.value)}
              className="w-full border rounded-lg px-3 py-2 text-sm outline-none focus:border-[#8F1729]"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1">
              To Date
            </label>
            <input
              type="date"
              value={toDate}
              onChange={(e) => setToDate(e.target.value)}
              className="w-full border rounded-lg px-3 py-2 text-sm outline-none focus:border-[#8F1729]"
            />
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 mt-4">
          <p className="text-sm text-gray-500">
            Total records:{" "}
            <span className="font-semibold text-gray-800">
              {filteredOrders.length}
            </span>
          </p>

          <button
            onClick={() => {
              setSearch("");
              setFromDate("");
              setToDate("");
              setPlatform("All Platforms");
            }}
            className="text-sm text-[#8F1729] hover:underline"
          >
            Clear Filters
          </button>
        </div>
      </div>

      {/* Orders Table */}
      <div className="bg-white border rounded-xl overflow-hidden">
        {error && (
          <div className="p-4 text-sm text-red-600 bg-red-50">{error}</div>
        )}

        <div className="overflow-x-auto">
          <table className="w-full min-w-[1100px] text-sm text-left">
            <thead className="bg-gray-50 text-gray-600 border-b">
              <tr>
                <th className="px-4 py-3 font-semibold">Order ID</th>
                <th className="px-4 py-3 font-semibold">Platform</th>
                <th className="px-4 py-3 font-semibold">Order Date</th>
                <th className="px-4 py-3 font-semibold">Customer</th>
                <th className="px-4 py-3 font-semibold">Products</th>
                <th className="px-4 py-3 font-semibold">Qty</th>
                <th className="px-4 py-3 font-semibold">Amount</th>
                <th className="px-4 py-3 font-semibold">Payment</th>
                <th className="px-4 py-3 font-semibold">Order Status</th>
                <th className="px-4 py-3 font-semibold text-center">Actions</th>
              </tr>
            </thead>

            <tbody className="divide-y">
              {loading ? (
                <tr>
                  <td colSpan="10" className="text-center py-12 text-gray-500">
                    Loading manual orders...
                  </td>
                </tr>
              ) : paginatedOrders.length === 0 ? (
                <tr>
                  <td colSpan="10" className="text-center py-12 text-gray-500">
                    No manual orders found.
                  </td>
                </tr>
              ) : (
                paginatedOrders.map((order) => {
                  const totalQty = (order.items || []).reduce(
                    (sum, item) => sum + Number(item.quantity || 0),
                    0,
                  );

                  const productNames = (order.items || [])
                    .map((item) => item.productName)
                    .filter(Boolean);

                  return (
                    <tr key={order._id} className="hover:bg-gray-50">
                      <td className="px-4 py-3 font-medium text-gray-800">
                        {order.orderId}
                      </td>

                      <td className="px-4 py-3">
                        <span className="px-2.5 py-1 rounded-md bg-gray-100 text-gray-700 text-xs font-medium">
                          {order.platform}
                        </span>
                      </td>

                      <td className="px-4 py-3 text-gray-600">
                        {formatDate(order.orderDate)}
                      </td>

                      <td className="px-4 py-3">
                        <p className="font-medium text-gray-800">
                          {order.customerName || "-"}
                        </p>
                        <p className="text-xs text-gray-500">
                          {order.customerPhone || ""}
                        </p>
                      </td>

                      <td className="px-4 py-3 text-gray-600 max-w-[220px]">
                        <div
                          className="truncate"
                          title={productNames.join(", ")}
                        >
                          {productNames.join(", ") || "-"}
                        </div>
                      </td>

                      <td className="px-4 py-3 text-gray-700">{totalQty}</td>

                      <td className="px-4 py-3 font-semibold text-gray-800">
                        {formatAmount(order.amount)}
                      </td>

                      <td className="px-4 py-3">
                        <span
                          className={`px-2 py-1 rounded-md text-xs ${getStatusClass(order.paymentStatus)}`}
                        >
                          {order.paymentStatus || "Pending"}
                        </span>
                      </td>

                      <td className="px-4 py-3">
                        <span
                          className={`px-2 py-1 rounded-md text-xs ${getStatusClass(order.orderStatus)}`}
                        >
                          {order.orderStatus || "Pending"}
                        </span>
                      </td>

                      <td className="px-4 py-3">
                        <div className="flex justify-center gap-2">
                          <button
                            onClick={() => openEditModal(order)}
                            title="Edit order"
                            className="p-2 rounded-md text-blue-600 hover:bg-blue-50"
                          >
                            <FaEdit />
                          </button>

                          <button
                            onClick={() => setDeletingOrder(order)}
                            title="Delete order"
                            className="p-2 rounded-md text-red-600 hover:bg-red-50"
                          >
                            <FaTrash />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3 p-4 border-t">
          <div className="flex items-center gap-2 text-sm text-gray-600">
            Rows per page:
            <select
              value={itemsPerPage}
              onChange={(e) => setItemsPerPage(Number(e.target.value))}
              className="border rounded-md px-2 py-1"
            >
              {[10, 25, 50, 100].map((value) => (
                <option key={value} value={value}>
                  {value}
                </option>
              ))}
            </select>
          </div>

          <div className="flex items-center gap-3 text-sm">
            <span className="text-gray-500">
              Page {currentPage} of {totalPages}
            </span>

            <button
              disabled={currentPage === 1}
              onClick={() => setCurrentPage((prev) => prev - 1)}
              className="px-3 py-1.5 border rounded-md disabled:opacity-40"
            >
              Previous
            </button>

            <button
              disabled={currentPage === totalPages}
              onClick={() => setCurrentPage((prev) => prev + 1)}
              className="px-3 py-1.5 border rounded-md disabled:opacity-40"
            >
              Next
            </button>
          </div>
        </div>
      </div>

      {/* Edit Modal */}
      {editingOrder && (
        <div className="fixed inset-0 z-[100] bg-black/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between p-5 border-b">
              <div>
                <h2 className="text-lg font-bold text-gray-800">
                  Edit Manual Order
                </h2>
                <p className="text-xs text-gray-500 mt-1">
                  {editingOrder.platform} · {editingOrder.orderId}
                </p>
              </div>

              <button
                onClick={() => setEditingOrder(null)}
                className="p-2 text-gray-500 hover:bg-gray-100 rounded-lg"
              >
                <FaTimes />
              </button>
            </div>

            <form onSubmit={handleUpdate} className="p-5 space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium mb-1">
                    Order ID
                  </label>
                  <input
                    name="orderId"
                    value={editForm.orderId}
                    onChange={handleEditChange}
                    required
                    className="w-full border rounded-lg px-3 py-2 text-sm"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium mb-1">
                    Order Date
                  </label>
                  <input
                    type="date"
                    name="orderDate"
                    value={editForm.orderDate}
                    onChange={handleEditChange}
                    required
                    className="w-full border rounded-lg px-3 py-2 text-sm"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium mb-1">
                    Customer Name
                  </label>
                  <input
                    name="customerName"
                    value={editForm.customerName}
                    onChange={handleEditChange}
                    required
                    className="w-full border rounded-lg px-3 py-2 text-sm"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium mb-1">
                    Phone
                  </label>
                  <input
                    name="customerPhone"
                    value={editForm.customerPhone}
                    onChange={handleEditChange}
                    className="w-full border rounded-lg px-3 py-2 text-sm"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium mb-1">
                    Email
                  </label>
                  <input
                    type="email"
                    name="customerEmail"
                    value={editForm.customerEmail}
                    onChange={handleEditChange}
                    className="w-full border rounded-lg px-3 py-2 text-sm"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium mb-1">
                    Payment Method
                  </label>
                  <select
                    name="paymentMethod"
                    value={editForm.paymentMethod}
                    onChange={handleEditChange}
                    className="w-full border rounded-lg px-3 py-2 text-sm"
                  >
                    <option value="COD">COD</option>
                    <option value="Prepaid">Prepaid</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-medium mb-1">
                    Payment Status
                  </label>
                  <select
                    name="paymentStatus"
                    value={editForm.paymentStatus}
                    onChange={handleEditChange}
                    className="w-full border rounded-lg px-3 py-2 text-sm"
                  >
                    <option value="Pending">Pending</option>
                    <option value="Paid">Paid</option>
                    <option value="Failed">Failed</option>
                    <option value="Refunded">Refunded</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-medium mb-1">
                    Order Status
                  </label>
                  <select
                    name="orderStatus"
                    value={editForm.orderStatus}
                    onChange={handleEditChange}
                    className="w-full border rounded-lg px-3 py-2 text-sm"
                  >
                    <option value="Pending">Pending</option>
                    <option value="Processing">Processing</option>
                    <option value="Shipped">Shipped</option>
                    <option value="Delivered">Delivered</option>
                    <option value="Cancelled">Cancelled</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-medium mb-1">
                    Shipping Charge
                  </label>
                  <input
                    type="number"
                    min="0"
                    name="shippingCharge"
                    value={editForm.shippingCharge}
                    onChange={handleEditChange}
                    className="w-full border rounded-lg px-3 py-2 text-sm"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium mb-1">
                    Tax Amount
                  </label>
                  <input
                    type="number"
                    min="0"
                    name="taxAmount"
                    value={editForm.taxAmount}
                    onChange={handleEditChange}
                    className="w-full border rounded-lg px-3 py-2 text-sm"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium mb-1">
                    Discount Amount
                  </label>
                  <input
                    type="number"
                    min="0"
                    name="discountAmount"
                    value={editForm.discountAmount}
                    onChange={handleEditChange}
                    className="w-full border rounded-lg px-3 py-2 text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium mb-1">Notes</label>
                <textarea
                  name="notes"
                  value={editForm.notes}
                  onChange={handleEditChange}
                  rows="3"
                  className="w-full border rounded-lg px-3 py-2 text-sm"
                />
              </div>

              <div className="flex justify-end gap-3 pt-3 border-t">
                <button
                  type="button"
                  onClick={() => setEditingOrder(null)}
                  className="px-4 py-2 border rounded-lg text-sm"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={saving}
                  className="px-5 py-2 rounded-lg bg-[#8F1729] text-white text-sm disabled:opacity-60"
                >
                  {saving ? "Updating..." : "Update Order"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation */}
      {deletingOrder && (
        <div className="fixed inset-0 z-[110] bg-black/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl w-full max-w-md p-6">
            <h2 className="text-lg font-bold text-gray-800">
              Delete Manual Order?
            </h2>

            <p className="text-sm text-gray-600 mt-3">
              Are you sure you want to delete order{" "}
              <strong>{deletingOrder.orderId}</strong> from{" "}
              <strong>{deletingOrder.platform}</strong>? This action cannot be
              undone.
            </p>

            <div className="flex justify-end gap-3 mt-6">
              <button
                onClick={() => setDeletingOrder(null)}
                disabled={deleting}
                className="px-4 py-2 border rounded-lg text-sm"
              >
                Cancel
              </button>

              <button
                onClick={handleDelete}
                disabled={deleting}
                className="px-4 py-2 rounded-lg bg-red-600 text-white text-sm disabled:opacity-60"
              >
                {deleting ? "Deleting..." : "Yes, Delete"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ManualOrders;
