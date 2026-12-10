import { useEffect, useState } from "react";
import * as XLSX from "xlsx";

import {
  fetchMyntraOrders,
  fetchMyntraOrderCounts,
} from "../services/myntraService";

import MyntraOrdersTable from "../components/myntra/MyntraOrdersTable";
import MyntraOrderFilters from "../components/myntra/MyntraOrderFilters";
import MyntraOrderDrawer from "../components/myntra/MyntraOrderDrawer";

const initialPagination = {
  currentPage: 1,
  pageSize: 10,
  totalOrders: 0,
  totalPages: 0,
};

const MyntraOrders = () => {
  const [orders, setOrders] = useState([]);
  const [counts, setCounts] = useState(null);

  const [pagination, setPagination] = useState(initialPagination);

  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [selectedOrder, setSelectedOrder] = useState(null);
  const [drawerOpen, setDrawerOpen] = useState(false);

  // Fetch order records
  useEffect(() => {
    let active = true;

    const timer = setTimeout(async () => {
      try {
        setLoading(true);
        setError("");

        const response = await fetchMyntraOrders({
          page: pagination.currentPage,
          limit: pagination.pageSize,
          search,
          status,
          startDate,
          endDate,
        });

        if (!active) return;

        setOrders(response.data || []);
        setPagination((prev) => ({
          ...prev,
          ...response.pagination,
        }));
      } catch (err) {
        if (!active) return;

        setError(
          err.response?.data?.message ||
            err.message ||
            "Unable to fetch Myntra orders.",
        );
      } finally {
        if (active) setLoading(false);
      }
    }, 350);

    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [
    search,
    status,
    startDate,
    endDate,
    pagination.currentPage,
    pagination.pageSize,
  ]);

  // Fetch overall statistics
  useEffect(() => {
    let active = true;

    const loadCounts = async () => {
      try {
        const result = await fetchMyntraOrderCounts();

        if (active) setCounts(result);
      } catch (err) {
        console.error("Myntra statistics error:", err);
      }
    };

    loadCounts();

    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    document.title = "ARM - Myntra Orders";
  }, []);

  const resetFilters = () => {
    setSearch("");
    setStatus("");
    setStartDate("");
    setEndDate("");
    setPagination((prev) => ({
      ...prev,
      currentPage: 1,
    }));
  };

  const handlePageChange = (page) => {
    setPagination((prev) => ({
      ...prev,
      currentPage: page,
    }));
  };

  const handleView = (order) => {
    setSelectedOrder(order);
    setDrawerOpen(true);
  };

  const handleExport = () => {
    if (!orders.length) {
      alert("No orders available to export.");
      return;
    }

    const exportData = orders.map((order) => ({
      "Store Order ID": order.storeOrderId || "",
      "Seller Order ID": order.sellerOrderId || "",
      "Order Line ID": order.orderLineId || "",
      "Order Date": order.createdOn || "",
      Product: order.product?.styleName || "",
      Brand: order.product?.brand || "",
      SKU: order.product?.sellerSkuCode || "",
      "Myntra SKU": order.product?.myntraSkuCode || "",
      Size: order.product?.size || "",
      Status: order.status?.description || "",
      "Status Code": order.status?.code || "",
      Amount: order.financial?.finalAmount ?? "",
      MRP: order.financial?.totalMrp ?? "",
      Discount: order.financial?.discount ?? "",
      Courier: order.shipping?.courierCode || "",
      Tracking: order.shipping?.trackingNumber || "",
      City: order.location?.city || "",
      State: order.location?.state || "",
      Pincode: order.location?.zipcode || "",
    }));

    const worksheet = XLSX.utils.json_to_sheet(exportData);
    const workbook = XLSX.utils.book_new();

    XLSX.utils.book_append_sheet(workbook, worksheet, "Myntra Orders");

    XLSX.writeFile(
      workbook,
      `myntra-orders-${new Date().toISOString().split("T")[0]}.xlsx`,
    );
  };

  const stats = [
    { title: "Total Orders", value: counts?.total ?? "—" },
    { title: "Completed", value: counts?.completed ?? "—" },
    { title: "Delivered", value: counts?.delivered ?? "—" },
    { title: "Shipped", value: counts?.shipped ?? "—" },
    { title: "Failed", value: counts?.failed ?? "—" },
    { title: "Customer Cancelled", value: counts?.cancelled ?? "—" },
    { title: "Processing", value: counts?.processing ?? "—" },
  ];

  return (
    <div className="min-h-screen bg-[#F7F6F3] p-4 text-[#172033] sm:p-5">
      {/* HEADER */}
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="h-10 w-[3px] rounded-full bg-[#A51E27]" />

          <div>
            <h1 className="text-[28px] font-semibold tracking-tight sm:text-[32px]">
              Myntra Orders
            </h1>

            <p className="mt-1 text-[10px] uppercase tracking-[0.18em] text-[#9A948A]">
              Order Management
            </p>
          </div>
        </div>

        <button
          onClick={handleExport}
          disabled={!orders.length}
          className="h-11 rounded-[11px] bg-[#A51E27] px-5 text-sm font-medium text-white shadow-md hover:bg-[#8F1821] disabled:opacity-40"
        >
          Export Current Page
        </button>
      </div>

      {/* FILTERS */}
      <div className="mb-5 rounded-xl border border-[#E5DFD6] bg-[#FFFDFC] p-4">
        <MyntraOrderFilters
          search={search}
          setSearch={(value) => {
            setSearch(value);
            setPagination((prev) => ({ ...prev, currentPage: 1 }));
          }}
          status={status}
          setStatus={(value) => {
            setStatus(value);
            setPagination((prev) => ({ ...prev, currentPage: 1 }));
          }}
          startDate={startDate}
          setStartDate={(value) => {
            setStartDate(value);
            setPagination((prev) => ({ ...prev, currentPage: 1 }));
          }}
          endDate={endDate}
          setEndDate={(value) => {
            setEndDate(value);
            setPagination((prev) => ({ ...prev, currentPage: 1 }));
          }}
          onReset={resetFilters}
        />
      </div>

      {/* STATISTICS */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-7">
        {stats.map((item) => (
          <div
            key={item.title}
            className="relative overflow-hidden rounded-xl bg-[#A51E27] p-4 text-white shadow-[0_5px_15px_rgba(165,30,39,0.12)]"
          >
            <div className="absolute left-5 right-5 top-0 h-[2px] bg-[#D6B56D]" />

            <p className="text-[11px] font-medium leading-5 text-white/90">
              {item.title}
            </p>

            <h2 className="mt-2 text-2xl font-semibold">
              {typeof item.value === "number"
                ? item.value.toLocaleString("en-IN")
                : item.value}
            </h2>
          </div>
        ))}
      </div>

      {/* ERROR */}
      {error && (
        <div className="mt-5 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          {error}
        </div>
      )}

      {/* TABLE */}
      <MyntraOrdersTable
        orders={orders}
        loading={loading}
        pagination={pagination}
        onPageChange={handlePageChange}
        onView={handleView}
      />

      {/* DETAILS DRAWER */}
      <MyntraOrderDrawer
        isOpen={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        order={selectedOrder}
      />
    </div>
  );
};

export default MyntraOrders;
