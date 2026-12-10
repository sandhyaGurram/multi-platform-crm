const MyntraOrderFilters = ({
  search,
  setSearch,
  status,
  setStatus,
  startDate,
  setStartDate,
  endDate,
  setEndDate,
  onReset,
}) => {
  return (
    <div className="flex flex-wrap items-center gap-3">
      <input
        type="text"
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        placeholder="Search Order ID, SKU, Product..."
        className="h-10 w-full sm:w-[260px] rounded-lg border border-[#DED9D0] bg-[#FFFDFC] px-3 text-sm outline-none focus:border-[#A51E27]"
      />

      <select
        value={status}
        onChange={(e) => setStatus(e.target.value)}
        className="h-10 rounded-lg border border-[#DED9D0] bg-[#FFFDFC] px-3 text-sm outline-none"
      >
        <option value="">All Statuses</option>
        <option value="C">Completed</option>
        <option value="DL">Delivered</option>
        <option value="SH">Shipped</option>
        <option value="WP">Warehouse Processing</option>
        <option value="PK">Packed</option>
        <option value="F">Failed</option>
        <option value="IC">Customer Cancellation</option>
        <option value="RTO">Return to Origin</option>
      </select>

      <input
        type="date"
        value={startDate}
        onChange={(e) => setStartDate(e.target.value)}
        className="h-10 rounded-lg border border-[#DED9D0] bg-[#FFFDFC] px-3 text-sm"
        aria-label="Start date"
      />

      <input
        type="date"
        value={endDate}
        min={startDate || undefined}
        onChange={(e) => setEndDate(e.target.value)}
        className="h-10 rounded-lg border border-[#DED9D0] bg-[#FFFDFC] px-3 text-sm"
        aria-label="End date"
      />

      <button
        type="button"
        onClick={onReset}
        className="h-10 rounded-lg border border-[#DED9D0] bg-white px-4 text-sm font-medium text-[#475569] hover:bg-[#F7F3ED]"
      >
        Reset
      </button>
    </div>
  );
};

export default MyntraOrderFilters;
