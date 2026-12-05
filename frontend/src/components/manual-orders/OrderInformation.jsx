const OrderInformation = ({ form, handleChange, readOnlyPlatform = false }) => {
  return (
    <section className="bg-white p-4 rounded-xl shadow-sm border border-gray-100">
      <h2 className="text-start text-lg font-semibold mb-5">
        Order Information
      </h2>

      <div className="grid grid-cols-1 md:grid-cols-5 gap-5">
        {/* Marketplace */}
        <div>
          <label className="block text-sm font-medium mb-2">
            Select Channel *
          </label>

          <select
            name="platform"
            value={form.platform}
            onChange={handleChange}
            required
            disabled={readOnlyPlatform}
            className="w-full h-8 px-3 text-xs border border-gray-300 rounded-lg outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="Shopify">Shopify</option>
            <option value="Shopsy">Shopsy</option>
            <option value="Amazon">Amazon</option>
            <option value="FBA">FBA</option>
            <option value="Flipkart">Flipkart</option>
            <option value="Myntra">Myntra</option>
            <option value="Meesho">Meesho</option>
            <option value="Ajio">Ajio</option>
            <option value="JioMart">JioMart</option>
            <option value="Offline">Offline</option>
          </select>
        </div>

        {/* Order ID */}
        <div>
          <label className="block text-sm font-medium mb-2">
            Marketplace Order ID *
          </label>

          <input
            type="text"
            name="orderId"
            value={form.orderId}
            onChange={handleChange}
            required
            placeholder="Enter marketplace order ID"
            className="w-full h-8 px-3 text-xs border border-gray-300 rounded-lg outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>

        {/* Order Date */}
        <div>
          <label className="block text-sm font-medium mb-2">Order Date *</label>

          <input
            type="date"
            name="orderDate"
            value={form.orderDate}
            onChange={handleChange}
            required
            className="w-full h-8 px-3 text-xs border border-gray-300 rounded-lg outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>

        {/* Order Status */}
        <div>
          <label className="block text-sm font-medium mb-2">Order Status</label>

          <select
            name="orderStatus"
            value={form.orderStatus}
            onChange={handleChange}
            className="w-full h-8 px-3 text-xs border border-gray-300 rounded-lg outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="New">New</option>
            <option value="Processing">Processing</option>
            <option value="Shipped">Shipped</option>
            <option value="Delivered">Delivered</option>
            <option value="Cancelled">Cancelled</option>
            <option value="Returned">Returned</option>
          </select>
        </div>

        {/* Executive Name */}
        <div>
          <label className="block text-sm font-medium mb-2">
            Executive Name *
          </label>

          <input
            type="text"
            name="executiveName"
            value={form.executiveName || ""}
            onChange={handleChange}
            required
            placeholder="Enter executive name"
            className="w-full h-8 px-3 text-xs border border-gray-300 rounded-lg outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>
      </div>
    </section>
  );
};

export default OrderInformation;
