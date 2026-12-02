const CustomerInformation = ({ form, handleChange }) => {
  return (
    <section className="bg-white p-4 rounded-xl shadow-sm border border-gray-100">
      <h2 className="text-start text-lg font-semibold mb-5">
        Customer Information
      </h2>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {/* Customer Name */}
        <div>
          <label className="block text-sm font-medium mb-2">
            Customer Name *
          </label>
          <input
            type="text"
            name="customerName"
            value={form.customerName}
            onChange={handleChange}
            required
            placeholder="Enter customer name"
            className="w-full h-8 px-3 text-xs border border-gray-300 rounded-lg outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>

        {/* Mobile Number */}
        <div>
          <label className="block text-sm font-medium mb-2">
            Mobile Number
          </label>
          <input
            type="text"
            name="customerPhone"
            value={form.customerPhone}
            onChange={handleChange}
            placeholder="Enter mobile number"
            className="w-full h-8 px-3 text-xs border border-gray-300 rounded-lg outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>

        {/* Email Address */}
        <div>
          <label className="block text-sm font-medium mb-2">
            Email Address
          </label>
          <input
            type="email"
            name="customerEmail"
            value={form.customerEmail}
            onChange={handleChange}
            placeholder="Enter email address"
            className="w-full h-8 px-3 text-xs border border-gray-300 rounded-lg outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>

        {/* Country */}
        <div>
          <label className="block text-sm font-medium mb-2">Country</label>
          <input
            type="text"
            name="country"
            value={form.country}
            onChange={handleChange}
            placeholder="Enter country"
            className="w-full h-8 px-3 text-xs border border-gray-300 rounded-lg outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>

        {/* City */}
        <div>
          <label className="block text-sm font-medium mb-2">City</label>
          <input
            type="text"
            name="city"
            value={form.city}
            onChange={handleChange}
            placeholder="Enter city"
            className="w-full h-8 px-3 text-xs border border-gray-300 rounded-lg outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>

        {/* State */}
        <div>
          <label className="block text-sm font-medium mb-2">State</label>
          <input
            type="text"
            name="state"
            value={form.state}
            onChange={handleChange}
            placeholder="Enter state"
            className="w-full h-8 px-3 text-xs border border-gray-300 rounded-lg outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>

        {/* Pincode */}
        <div>
          <label className="block text-sm font-medium mb-2">Pincode</label>
          <input
            type="text"
            name="pincode"
            value={form.pincode}
            onChange={handleChange}
            placeholder="Enter pincode"
            className="w-full h-8 px-3 text-xs border border-gray-300 rounded-lg outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>

        {/* Full Delivery Address */}
        <div className="md:col-span-3">
          <label className="block text-sm font-medium mb-2">
            Full Delivery Address
          </label>
          <textarea
            name="customerAddress"
            value={form.customerAddress}
            onChange={handleChange}
            rows="3"
            placeholder="Enter complete delivery address"
            className="w-full border border-gray-300 rounded-lg p-3 outline-none focus:ring-2 focus:ring-blue-500 resize-none"
          />
        </div>
      </div>
    </section>
  );
};

export default CustomerInformation;
