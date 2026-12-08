import OrderInformation from "../components/manual-orders/OrderInformation";
import CustomerInformation from "../components/manual-orders/CustomerInformation";
import ProductInformation from "../components/manual-orders/ProductInformation";
import PaymentInformation from "../components/manual-orders/PaymentInformation";
import { useEffect, useMemo, useState, useRef } from "react";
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
  importOfflineOrders,
} from "../services/manualOrderService";

const platforms = [
  "All Channels",
  "Shopify",
  "Shopsy",
  "Amazon",
  "FBA",
  "Flipkart",
  "Myntra",
  "Meesho",
  "Ajio",
  "JioMart",
  "Offline",
];

const initialEditForm = {
  orderId: "",
  executiveName: "",
  customerName: "",
  customerPhone: "",

  orderDate: "",
  paymentMethod: "COD",
  paymentStatus: "Pending",
  orderStatus: "Pending",
  shippingCharge: 0,

  discountAmount: 0,
  notes: "",
};

const ManualOrders = () => {
  const navigate = useNavigate();
  const fileInputRef = useRef(null);
  const [selectedFile, setSelectedFile] = useState(null);
  const [importing, setImporting] = useState(false);

  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [platform, setPlatform] = useState("All Channels");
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

  const [editingItems, setEditingItems] = useState([]);

  const handleFileChange = (e) => {
    setSelectedFile(e.target.files[0] || null);
  };

  const fetchOrders = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await getManualOrders(
        platform === "All Channels" ? undefined : platform,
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
        order.executiveName?.toLowerCase().includes(searchText) ||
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

  const formatDateTime = (date) => {
    if (!date) return "-";

    return new Date(date).toLocaleString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
      hour12: true,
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
      platform: order.platform || "Shopify",
      orderId: order.orderId || "",
      executiveName: order.executiveName || "",
      orderDate: order.orderDate
        ? new Date(order.orderDate).toLocaleDateString("en-CA")
        : "",
      orderStatus: order.orderStatus || "",

      customerName: order.customerName || "",
      customerPhone: order.customerPhone || "",

      customerAddress: order.customerAddress || "",
      city: order.city || "",
      state: order.state || "",
      pincode: order.pincode || "",
      country: order.country || "India",

      paymentMethod: order.paymentMethod || "COD",
      paymentStatus: order.paymentStatus || "Pending",

      courierPartner: order.courierPartner || "",
      trackingId: order.trackingId || "",
      awbNumber: order.awbNumber || "",
      trackingUrl: order.trackingUrl || "",

      shippingCharge: order.shippingCharge ?? 0,
      discountAmount: order.discountAmount ?? 0,

      notes: order.notes || "",
    });

    setEditingItems(
      (order.items || []).map((item) => ({
        productName: item.productName || "",
        sku: item.sku || "",
        variant: item.variant || "",
        quantity: item.quantity || 1,
        unitPrice: item.unitPrice ?? "",
        itemTotal: item.itemTotal ?? 0,
      })),
    );
  };

  const handleEditChange = (e) => {
    const { name, value } = e.target;

    setEditForm((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleEditItemChange = (index, e) => {
    const { name, value } = e.target;

    setEditingItems((prev) =>
      prev.map((item, i) => {
        if (i !== index) return item;

        const updatedItem = {
          ...item,
          [name]: value,
        };

        if (name === "quantity" || name === "unitPrice") {
          const quantity = Number(name === "quantity" ? value : item.quantity);

          const unitPrice = Number(
            name === "unitPrice" ? value : item.unitPrice,
          );

          updatedItem.itemTotal = quantity * unitPrice;
        }

        return updatedItem;
      }),
    );
  };

  const addEditingItem = () => {
    setEditingItems((prev) => [
      ...prev,
      {
        productName: "",
        sku: "",
        variant: "",
        quantity: 1,
        unitPrice: "",
        itemTotal: 0,
      },
    ]);
  };

  const removeEditingItem = (index) => {
    setEditingItems((prev) => prev.filter((_, i) => i !== index));
  };

  const editSubtotal = editingItems.reduce(
    (total, item) => total + Number(item.itemTotal || 0),
    0,
  );

  const editShipping = Number(editForm.shippingCharge || 0);

  const editDiscount = Number(editForm.discountAmount || 0);

  const editTotalAmount = Math.max(
    0,
    editSubtotal + editShipping + editDiscount,
  );

  const handleUpdate = async (e) => {
    e.preventDefault();

    if (!editForm.orderId.trim()) {
      alert("Please enter marketplace order ID");
      return;
    }

    if (!editForm.executiveName.trim()) {
      alert("Please enter executive name");
      return;
    }

    if (!editForm.customerName.trim()) {
      alert("Please enter customer name");
      return;
    }

    if (editingItems.length === 0) {
      alert("Please add at least one product");
      return;
    }

    const invalidItem = editingItems.some(
      (item) =>
        !item.productName?.trim() ||
        !Number.isInteger(Number(item.quantity)) ||
        Number(item.quantity) < 1 ||
        item.unitPrice === "" ||
        !Number.isFinite(Number(item.unitPrice)) ||
        Number(item.unitPrice) < 0 ||
        !Number.isFinite(Number(item.itemTotal)) ||
        Number(item.itemTotal) < 0,
    );

    if (invalidItem) {
      alert("Please check all product details");
      return;
    }

    if (
      !Number.isFinite(editTotalAmount) ||
      editShipping < 0 ||
      editDiscount < 0 ||
      editTotalAmount <= 0
    ) {
      alert("Please enter valid order amounts");
      return;
    }

    try {
      setSaving(true);

      const updatedOrder = {
        ...editingOrder,
        ...editForm,

        // Keep the original marketplace collection
        platform: editingOrder.platform,

        executiveName: editForm.executiveName.trim(),

        orderDate: new Date(`${editForm.orderDate}T12:00:00`).toISOString(),

        amount: Number(editTotalAmount.toFixed(2)),

        shippingCharge: editShipping,

        discountAmount: editDiscount,

        items: editingItems.map((item) => ({
          ...item,
          quantity: Number(item.quantity),
          unitPrice: Number(item.unitPrice),
          itemTotal: Number(item.itemTotal),
        })),
      };

      await updateManualOrder(
        editingOrder.platform,
        editingOrder._id,
        updatedOrder,
      );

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

  const handleImport = async () => {
    if (!selectedFile) {
      alert("Please choose an Excel file first.");
      return;
    }

    try {
      setImporting(true);

      const result = await importOfflineOrders(selectedFile);

      console.log("COMPLETE IMPORT RESPONSE:", result);
      console.table(result.details);

      alert(
        `Total Rows: ${result.totalRows}\n` +
          `Imported: ${result.imported}\n` +
          `Skipped: ${result.skipped}\n\n` +
          result.details
            .map((item) => `Row ${item.row}: ${item.reason}`)
            .join("\n"),
      );

      setSelectedFile(null);

      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }

      await fetchOrders();
    } catch (error) {
      console.error("Excel import error:", error);

      alert(
        error.response?.data?.message ||
          error.message ||
          "Excel import failed.",
      );
    } finally {
      setImporting(false);
    }
  };

  return (
    <div className="p-4 md:p-6 space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-gray-800">Manual Orders</h2>
        </div>

        <div className="flex items-center border border-gray-300 rounded-xl overflow-hidden bg-white h-12">
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="px-5 h-full bg-gray-50 hover:bg-gray-100 text-sm font-medium border-r border-gray-300"
          >
            Choose File
          </button>

          <input
            ref={fileInputRef}
            type="file"
            accept=".xlsx,.xls,.csv"
            onChange={handleFileChange}
            className="hidden"
          />

          <div className="px-3 text-sm text-gray-500 w-36 truncate">
            {selectedFile ? selectedFile.name : "No file chosen"}
          </div>

          <button
            type="button"
            onClick={handleImport}
            disabled={!selectedFile || importing}
          >
            {importing ? "Importing..." : "Import"}
          </button>
        </div>

        <div className="flex flex-wrap gap-2">
          {/* Hidden Excel Input */}

          {/* Refresh */}
          <button
            onClick={fetchOrders}
            disabled={loading}
            className="flex items-center gap-2 px-4 py-2.5 border rounded-lg text-gray-700 hover:bg-gray-50"
          >
            <FaSyncAlt className={loading ? "animate-spin" : ""} />
            Refresh
          </button>

          {/* Add Manual Order */}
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
                  value={item === "All Channels" ? item : item}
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
              setPlatform("All Channels");
            }}
            className="text-sm text-[#8F1729] hover:underline"
          >
            Clear Filters
          </button>
        </div>
      </div>

      {/* Orders Table */}

      {/* Orders Table */}
      <div className="bg-white border rounded-xl overflow-hidden">
        {error && (
          <div className="p-4 text-sm text-red-600 bg-red-50">{error}</div>
        )}

        <div className="overflow-x-auto">
          <table className="w-full min-w-[2500px] text-sm text-left">
            <thead className="bg-gray-50 text-gray-600 border-b">
              <tr>
                <th className="px-2 py-2 font-semibold text-center">S.No</th>
                <th className="px-2 py-2 font-semibold">Order ID</th>
                <th className="px-2 py-2 font-semibold">Channel</th>
                <th className="px-2 py-2 font-semibold">Order Date</th>
                <th className="px-2 py-2 font-semibold">Customer Name</th>
                <th className="px-2 py-2 font-semibold">Contact</th>

                <th className="px-2 py-2 font-semibold">Location</th>
                <th className="px-2 py-2 font-semibold">Products</th>
                <th className="px-2 py-2 font-semibold">Qty</th>
                <th className="px-2 py-2 font-semibold">Order Amount</th>
                <th className="px-2 py-2 font-semibold">Payment</th>
                <th className="px-2 py-2 font-semibold">Order Status</th>
                <th className="px-4 py-3 font-semibold">Last Updated</th>
                <th className="px-2 py-2 font-semibold">Executive</th>
                <th className="px-2 py-2 font-semibold">Courier Partner</th>
                <th className="px-2 py-2 font-semibold">Tracking Number</th>
                <th className="px-2 py-2 font-semibold">AWB Number</th>
                <th className="px-2 py-2 font-semibold">Tracking URL</th>
                <th className="px-2 py-2 font-semibold">Shipping Charge</th>
                <th className="px-2 py-2 font-semibold">Discount</th>
                <th className="px-2 py-2 font-semibold text-center">Actions</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-gray-200">
              {loading ? (
                <tr>
                  <td colSpan="21" className="text-center py-12 text-gray-500">
                    Loading manual orders...
                  </td>
                </tr>
              ) : paginatedOrders.length === 0 ? (
                <tr>
                  <td colSpan="21" className="text-center py-12 text-gray-500">
                    No manual orders found.
                  </td>
                </tr>
              ) : (
                paginatedOrders.map((order, index) => {
                  const totalQty = (order.items || []).reduce(
                    (sum, item) => sum + Number(item.quantity || 0),
                    0,
                  );

                  const productNames = (order.items || [])
                    .map((item) => item.productName)
                    .filter(Boolean);

                  const address = [
                    order.customerAddress,
                    order.city,
                    order.state,
                    order.pincode,
                    order.country,
                  ]
                    .filter(Boolean)
                    .join(", ");

                  const trackingUrl = order.trackingUrl || "";

                  const validTrackingUrl = /^https?:\/\//i.test(trackingUrl);

                  return (
                    <tr key={order._id} className="hover:bg-gray-50 align-top">
                      <td className="px-2 py-2 text-center font-medium text-gray-700">
                        {(currentPage - 1) * itemsPerPage + index + 1}
                      </td>
                      {/* Order ID */}
                      <td className="px-2 py-2 font-medium text-gray-800 whitespace-normal break-words min-w-[100px]">
                        {order.orderId || "-"}
                      </td>

                      {/* Platform */}
                      <td className="px-2 py-2 min-w-[90px]">
                        <span className="inline-block px-2.5 py-1 rounded-md bg-gray-100 text-gray-700 text-xs font-medium">
                          {order.platform || "-"}
                        </span>
                      </td>

                      {/* Order Date */}
                      <td className="px-2 py-2 text-gray-600 min-w-[90px]">
                        {formatDate(order.orderDate)}
                      </td>

                      {/* Customer Name */}
                      <td className="px-2 py-2 text-gray-800 min-w-[80px] whitespace-normal break-words">
                        {order.customerName || "-"}
                      </td>

                      {/* Phone */}
                      <td className="px-2 py-2 text-gray-700 min-w-[100px] whitespace-normal break-words">
                        {order.customerPhone || "-"}
                      </td>

                      {/* Delivery Address */}
                      <td className="px-2 py-2 text-gray-600 min-w-[150px] max-w-[200px] whitespace-normal break-words">
                        {address || "-"}
                      </td>

                      {/* Products */}
                      <td className="px-2 py-2 min-w-[280px] max-w-[350px]">
                        <div className="flex flex-col gap-1">
                          {order.items?.map((item, index) => (
                            <div key={index} className="flex items-start gap-2">
                              <span className="text-[#8F1729] font-bold">
                                •
                              </span>

                              {item.productName}
                            </div>
                          ))}
                        </div>
                      </td>

                      {/* Quantity */}
                      <td className="px-2 py-2 text-gray-700 min-w-[40px]">
                        {totalQty}
                      </td>

                      {/* Order Amount */}
                      <td className="px-2 py-2 font-semibold text-gray-800 min-w-[80px] whitespace-nowrap">
                        {formatAmount(order.amount)}
                      </td>

                      {/* Payment Method + Status */}
                      <td className="px-2 py-2 min-w-[110px]">
                        <div className="flex  items-start gap-2">
                          <span className="text-sm font-medium text-gray-800">
                            {order.paymentMethod || "-"}
                          </span>

                          <span
                            className={`px-2 py-1 rounded-md text-xs ${getStatusClass(
                              order.paymentStatus,
                            )}`}
                          >
                            {order.paymentStatus || "Pending"}
                          </span>
                        </div>
                      </td>

                      {/* Order Status */}
                      <td className="px-2 py-2 min-w-[80px]">
                        {order.orderStatus && (
                          <span
                            className={`inline-block px-2 py-1 rounded-md text-xs ${getStatusClass(
                              order.orderStatus,
                            )}`}
                          >
                            {order.orderStatus}
                          </span>
                        )}
                      </td>

                      {/* Last Updated */}
                      <td className="px-4 py-3 min-w-[170px] whitespace-nowrap text-gray-600">
                        {formatDateTime(order.updatedAt || order.createdAt)}
                      </td>

                      {/* Executive */}
                      <td className="px-2 py-2 text-gray-800 min-w-[100px] whitespace-normal break-words">
                        {order.executiveName || "-"}
                      </td>

                      {/* Courier Partner */}
                      <td className="px-2 py-2 text-gray-700 min-w-[150px] whitespace-normal break-words">
                        {order.courierPartner || "-"}
                      </td>

                      {/* Tracking Number */}
                      <td className="px-2 py-2 text-gray-700 min-w-[170px] whitespace-normal break-words">
                        {order.trackingId || "-"}
                      </td>

                      {/* AWB Number */}
                      <td className="px-2 py-2 text-gray-700 min-w-[160px] whitespace-normal break-words">
                        {order.awbNumber || "-"}
                      </td>

                      {/* Tracking URL */}
                      <td className="px-2 py-2 min-w-[140px]">
                        {validTrackingUrl ? (
                          <a
                            href={trackingUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-blue-600 hover:underline font-medium"
                          >
                            Track Order
                          </a>
                        ) : (
                          "-"
                        )}
                      </td>

                      {/* Shipping Charge */}
                      <td className="px-2 py-2 text-gray-700 min-w-[50px] whitespace-nowrap">
                        {formatAmount(order.shippingCharge)}
                      </td>

                      {/* Discount */}
                      <td className="px-2 py-2 text-gray-700 min-w-[50px] whitespace-nowrap">
                        {formatAmount(order.discountAmount)}
                      </td>

                      {/* Actions */}
                      <td className="px-2 py-2 min-w-[110px]">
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
          <div className="bg-gray-50 rounded-xl w-full max-w-6xl max-h-[92vh] overflow-y-auto shadow-xl">
            {/* Modal Header */}
            <div className="sticky top-0 z-20 bg-white border-b p-5 flex items-center justify-between">
              <div>
                <h2 className="text-xl font-bold text-gray-800">
                  Edit Manual Order
                </h2>

                <p className="text-sm text-gray-500 mt-1">
                  {editingOrder.platform} · {editingOrder.orderId}
                </p>
              </div>

              <button
                type="button"
                onClick={() => setEditingOrder(null)}
                className="p-2 rounded-lg hover:bg-gray-100 text-gray-600"
              >
                <FaTimes />
              </button>
            </div>

            <form onSubmit={handleUpdate} className="p-5 space-y-5">
              {/* Order Information */}
              <OrderInformation
                form={editForm}
                handleChange={handleEditChange}
                readOnlyPlatform={true}
              />

              {/* Customer Information */}
              <CustomerInformation
                form={editForm}
                handleChange={handleEditChange}
              />

              {/* Product Information */}
              <ProductInformation
                items={editingItems}
                handleItemChange={handleEditItemChange}
                addItem={addEditingItem}
                removeItem={removeEditingItem}
              />

              {/* Payment Information */}
              <PaymentInformation
                form={editForm}
                handleChange={handleEditChange}
              />

              {/* Order Summary */}
              <section className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
                <h2 className="text-lg font-semibold mb-4">Order Summary</h2>

                <div className="space-y-3">
                  <div className="flex justify-between text-gray-600">
                    <span>Products Subtotal</span>
                    <span>₹{editSubtotal.toFixed(2)}</span>
                  </div>

                  <div className="flex justify-between text-gray-600">
                    <span>Shipping Charges</span>
                    <span>₹{editShipping.toFixed(2)}</span>
                  </div>

                  <div className="flex justify-between text-gray-600">
                    <span>Discount</span>
                    <span>- ₹{editDiscount.toFixed(2)}</span>
                  </div>

                  <hr />

                  <div className="flex justify-between items-center">
                    <span className="text-lg font-bold">
                      Final Order Amount
                    </span>

                    <span className="text-2xl font-bold text-green-600">
                      ₹{editTotalAmount.toFixed(2)}
                    </span>
                  </div>
                </div>
              </section>

              {/* Modal Footer */}
              <div className="sticky bottom-0 bg-white border-t p-4 flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setEditingOrder(null)}
                  disabled={saving}
                  className="px-6 py-2.5 rounded-lg border border-gray-300 bg-white hover:bg-gray-100"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={saving}
                  className="px-7 py-2.5 rounded-lg bg-[#8F1729] hover:bg-[#741322] text-white font-medium disabled:opacity-50"
                >
                  {saving ? "Updating Order..." : "Update Order"}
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
