const PaymentInformation = ({ form, handleChange }) => {
  return (
    <section className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
      <h2 className="text-lg font-semibold mb-5">
        Payment & Shipping Information
      </h2>

      {/* PAYMENT DETAILS */}

      <h3 className="font-medium text-gray-700 mb-4">Payment Details</h3>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {/* Payment Method */}

        <div>
          <label className="block text-sm font-medium mb-2">
            Payment Method *
          </label>

          <select
            name="paymentMethod"
            value={form.paymentMethod}
            onChange={handleChange}
            required
            className="w-full border border-gray-300 rounded-lg p-3 outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="COD">COD</option>
            <option value="Prepaid">Prepaid</option>
          </select>
        </div>

        {/* Payment Status */}

        <div>
          <label className="block text-sm font-medium mb-2">
            Payment Status *
          </label>

          <select
            name="paymentStatus"
            value={form.paymentStatus}
            onChange={handleChange}
            required
            className="w-full border border-gray-300 rounded-lg p-3 outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="Pending">Pending</option>
            <option value="Paid">Paid</option>
            <option value="Failed">Failed</option>
            <option value="Refunded">Refunded</option>
          </select>
        </div>
      </div>

      {/* AMOUNT DETAILS */}

      <h3 className="font-medium text-gray-700 mt-7 mb-4">Amount Details</h3>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {/* Shipping */}

        <div>
          <label className="block text-sm font-medium mb-2">
            Shipping Charges (₹)
          </label>

          <input
            type="number"
            name="shippingCharge"
            min="0"
            step="0.01"
            value={form.shippingCharge}
            onChange={handleChange}
            className="w-full border border-gray-300 rounded-lg p-3 outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>

        {/* Discount */}

        <div>
          <label className="block text-sm font-medium mb-2">Discount (₹)</label>

          <input
            type="number"
            name="discountAmount"
            min="0"
            step="0.01"
            value={form.discountAmount}
            onChange={handleChange}
            className="w-full border border-gray-300 rounded-lg p-3 outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>

        {/* Tax */}

        <div>
          <label className="block text-sm font-medium mb-2">
            Tax Amount (₹)
          </label>

          <input
            type="number"
            name="taxAmount"
            min="0"
            step="0.01"
            value={form.taxAmount}
            onChange={handleChange}
            className="w-full border border-gray-300 rounded-lg p-3 outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>
      </div>

      {/* SHIPPING DETAILS */}

      <h3 className="font-medium text-gray-700 mt-7 mb-4">
        Shipping & Tracking Details
      </h3>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {/* Courier */}

        <div>
          <label className="block text-sm font-medium mb-2">
            Courier Partner
          </label>

          <input
            type="text"
            name="courierPartner"
            value={form.courierPartner}
            onChange={handleChange}
            placeholder="Enter courier partner"
            className="w-full border border-gray-300 rounded-lg p-3 outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>

        {/* Tracking ID */}

        <div>
          <label className="block text-sm font-medium mb-2">Tracking ID</label>

          <input
            type="text"
            name="trackingId"
            value={form.trackingId}
            onChange={handleChange}
            placeholder="Enter tracking ID"
            className="w-full border border-gray-300 rounded-lg p-3 outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>

        {/* AWB Number */}

        <div>
          <label className="block text-sm font-medium mb-2">AWB Number</label>

          <input
            type="text"
            name="awbNumber"
            value={form.awbNumber}
            onChange={handleChange}
            placeholder="Enter AWB number"
            className="w-full border border-gray-300 rounded-lg p-3 outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>

        {/* Tracking URL */}

        <div>
          <label className="block text-sm font-medium mb-2">Tracking URL</label>

          <input
            type="url"
            name="trackingUrl"
            value={form.trackingUrl}
            onChange={handleChange}
            placeholder="Enter tracking URL"
            className="w-full border border-gray-300 rounded-lg p-3 outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>
      </div>

      {/* INTERNAL NOTES */}

      <div className="mt-6">
        <label className="block text-sm font-medium mb-2">Internal Notes</label>

        <textarea
          name="notes"
          value={form.notes}
          onChange={handleChange}
          rows={3}
          placeholder="Enter additional order information..."
          className="w-full border border-gray-300 rounded-lg p-3 outline-none focus:ring-2 focus:ring-blue-500 resize-none"
        />
      </div>
    </section>
  );
};

export default PaymentInformation;
