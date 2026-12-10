const statusStyles = {
  C: "bg-green-100 text-green-700",
  DL: "bg-green-100 text-green-700",
  SH: "bg-blue-100 text-blue-700",
  WP: "bg-yellow-100 text-yellow-700",
  PK: "bg-purple-100 text-purple-700",
  F: "bg-red-100 text-red-700",
  IC: "bg-red-100 text-red-700",
  RTO: "bg-orange-100 text-orange-700",
};

const formatDate = (date) => {
  if (!date) return "-";

  return new Date(date).toLocaleDateString("en-IN");
};

const formatAmount = (amount) => {
  if (amount == null) return "-";

  return `₹ ${Number(amount).toLocaleString("en-IN")}`;
};

const MyntraOrdersTable = ({
  orders,
  loading,
  pagination,
  onPageChange,
  onView,
}) => {
  const columns = [
    "ORDER ID",
    "PRODUCT",
    "SKU",
    "CITY",
    "ORDER DATE",
    "AMOUNT",
    "TRACKING ID",
    "STATUS",
  ];

  return (
    <div className="mt-5 overflow-hidden rounded-2xl border border-[#E5DFD6] bg-[#FFFDFC] shadow-sm">
      <div className="overflow-x-auto">
        <table className="w-full min-w-[1100px] text-left">
          <thead className="bg-[#F8F6F2]">
            <tr>
              {columns.map((column) => (
                <th
                  key={column}
                  className="border-b border-[#E5DFD6] px-4 py-4 text-[10px] font-semibold text-[#64748B]"
                >
                  {column}
                </th>
              ))}
            </tr>
          </thead>

          <tbody>
            {loading ? (
              <tr>
                <td
                  colSpan={columns.length}
                  className="py-12 text-center text-sm text-gray-500"
                >
                  Loading Myntra orders...
                </td>
              </tr>
            ) : orders.length === 0 ? (
              <tr>
                <td
                  colSpan={columns.length}
                  className="py-12 text-center text-sm text-gray-500"
                >
                  No Myntra orders found.
                </td>
              </tr>
            ) : (
              orders.map((order) => {
                const code = order.status?.code || "";

                return (
                  <tr
                    key={order._id}
                    onClick={() => onView(order)}
                    className="cursor-pointer border-b border-[#E5DFD6] transition hover:bg-[#F9F6F1]"
                  >
                    <td className="px-4 py-4 text-xs font-medium text-[#334155]">
                      {order.storeOrderId || "-"}
                    </td>

                    <td className="max-w-[220px] truncate px-4 py-4 text-xs text-[#475569]">
                      {order.product?.styleName || "-"}
                    </td>

                    <td className="px-4 py-4 text-xs text-[#475569]">
                      {order.product?.sellerSkuCode || "-"}
                    </td>

                    <td className="px-4 py-4 text-xs text-[#475569]">
                      {order.location?.city || "-"}
                    </td>

                    <td className="whitespace-nowrap px-4 py-4 text-xs text-[#475569]">
                      {formatDate(order.createdOn)}
                    </td>

                    <td className="whitespace-nowrap px-4 py-4 text-xs font-medium text-[#334155]">
                      {formatAmount(order.financial?.finalAmount)}
                    </td>

                    <td className="px-4 py-4 text-xs text-[#475569]">
                      {order.shipping?.trackingNumber || "-"}
                    </td>

                    <td className="px-4 py-4">
                      <span
                        className={`whitespace-nowrap rounded-full px-3 py-1.5 text-[11px] font-semibold ${
                          statusStyles[code] || "bg-gray-100 text-gray-700"
                        }`}
                      >
                        {order.status?.description || code || "Unknown"}
                      </span>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#E5DFD6] px-5 py-4">
        <span className="text-xs text-[#64748B]">
          {pagination.totalOrders === 0
            ? "0 orders"
            : `${(pagination.currentPage - 1) * pagination.pageSize + 1}-${Math.min(
                pagination.currentPage * pagination.pageSize,
                pagination.totalOrders,
              )} of ${pagination.totalOrders}`}
        </span>

        <div className="flex items-center gap-3">
          <span className="text-xs text-[#64748B]">
            Rows per page: {pagination.pageSize}
          </span>

          <button
            type="button"
            disabled={pagination.currentPage <= 1 || loading}
            onClick={() => onPageChange(pagination.currentPage - 1)}
            className="rounded-lg border px-3 py-2 text-sm disabled:opacity-40"
          >
            Previous
          </button>

          <span className="text-xs font-medium">
            {pagination.currentPage} / {Math.max(1, pagination.totalPages)}
          </span>

          <button
            type="button"
            disabled={
              pagination.currentPage >= pagination.totalPages || loading
            }
            onClick={() => onPageChange(pagination.currentPage + 1)}
            className="rounded-lg border px-3 py-2 text-sm disabled:opacity-40"
          >
            Next
          </button>
        </div>
      </div>
    </div>
  );
};

export default MyntraOrdersTable;
