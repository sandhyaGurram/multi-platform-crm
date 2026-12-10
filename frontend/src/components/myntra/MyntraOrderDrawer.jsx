const MyntraOrderDrawer = ({ isOpen, onClose, order }) => {
  if (!isOpen || !order) return null;

  const Section = ({ title, children }) => (
    <div className="mb-5">
      <h3 className="mb-3 border-b border-[#E5DFD6] pb-2 text-sm font-semibold text-[#A51E27]">
        {title}
      </h3>
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">{children}</div>
    </div>
  );

  const Detail = ({ label, value }) => (
    <div>
      <p className="text-[10px] uppercase tracking-wide text-gray-400">
        {label}
      </p>
      <p className="mt-1 break-words text-xs font-medium text-[#334155]">
        {value ?? "-"}
      </p>
    </div>
  );

  const money = (value) =>
    value == null ? "-" : `₹ ${Number(value).toLocaleString("en-IN")}`;

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/40">
      <div className="flex h-full w-full max-w-[650px] flex-col bg-[#FFFDFC] shadow-2xl">
        <div className="flex items-center justify-between border-b border-[#E5DFD6] px-6 py-5">
          <div>
            <h2 className="text-xl font-semibold text-[#172033]">
              Myntra Order Details
            </h2>
            <p className="mt-1 text-xs text-gray-500">
              Order ID: {order.storeOrderId || "-"}
            </p>
          </div>

          <button
            onClick={onClose}
            className="rounded-lg px-3 py-2 text-xl text-gray-500 hover:bg-gray-100"
            aria-label="Close order details"
          >
            ×
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6">
          <Section title="Order Information">
            <Detail label="Store Order ID" value={order.storeOrderId} />
            <Detail label="Seller Order ID" value={order.sellerOrderId} />
            <Detail label="Order Line ID" value={order.orderLineId} />
            <Detail label="Order Release ID" value={order.orderReleaseId} />
            <Detail label="Seller ID" value={order.sellerId} />
            <Detail label="Warehouse ID" value={order.warehouseId} />
            <Detail
              label="Order Date"
              value={
                order.createdOn
                  ? new Date(order.createdOn).toLocaleString("en-IN")
                  : "-"
              }
            />
          </Section>

          <Section title="Product Information">
            <Detail label="Product" value={order.product?.styleName} />
            <Detail label="Brand" value={order.product?.brand} />
            <Detail label="Seller SKU" value={order.product?.sellerSkuCode} />
            <Detail label="Myntra SKU" value={order.product?.myntraSkuCode} />
            <Detail label="SKU ID" value={order.product?.skuId} />
            <Detail label="Style ID" value={order.product?.styleId} />
            <Detail label="Size" value={order.product?.size} />
            <Detail label="Article Type" value={order.product?.articleType} />
          </Section>

          <Section title="Order Status">
            <Detail label="Status Code" value={order.status?.code} />
            <Detail label="Status" value={order.status?.description} />
            <Detail
              label="Cancellation Reason"
              value={order.cancellation?.reason}
            />
            <Detail
              label="Cancellation Date"
              value={
                order.cancellation?.cancelledOn
                  ? new Date(order.cancellation.cancelledOn).toLocaleString(
                      "en-IN",
                    )
                  : "-"
              }
            />
          </Section>

          <Section title="Shipping Information">
            <Detail label="Courier" value={order.shipping?.courierCode} />
            <Detail
              label="Tracking Number"
              value={order.shipping?.trackingNumber}
            />
            <Detail label="Packet ID" value={order.shipping?.packetId} />
            <Detail
              label="Seller Packet ID"
              value={order.shipping?.sellerPacketId}
            />
            <Detail
              label="Warehouse ID"
              value={order.shipping?.sellerWarehouseId}
            />
          </Section>

          <Section title="Delivery Location">
            <Detail label="City" value={order.location?.city} />
            <Detail label="State" value={order.location?.state} />
            <Detail label="Pincode" value={order.location?.zipcode} />
          </Section>

          <Section title="Financial Information">
            <Detail
              label="Final Amount"
              value={money(order.financial?.finalAmount)}
            />
            <Detail
              label="Total MRP"
              value={money(order.financial?.totalMrp)}
            />
            <Detail label="Discount" value={money(order.financial?.discount)} />
            <Detail
              label="Coupon Discount"
              value={money(order.financial?.couponDiscount)}
            />
            <Detail
              label="Shipping Charge"
              value={money(order.financial?.shippingCharge)}
            />
            <Detail
              label="Gift Charge"
              value={money(order.financial?.giftCharge)}
            />
            <Detail
              label="Tax Recovery"
              value={money(order.financial?.taxRecovery)}
            />
            <Detail
              label="GT Charges"
              value={money(order.financial?.gtCharges)}
            />
            <Detail
              label="Seller Price"
              value={money(order.financial?.sellerPrice)}
            />
          </Section>

          <Section title="Order Timeline">
            {Object.entries(order.timeline || {}).map(([key, value]) => (
              <Detail
                key={key}
                label={key.replace(/([A-Z])/g, " $1")}
                value={value ? new Date(value).toLocaleString("en-IN") : "-"}
              />
            ))}
          </Section>

          <p className="text-[10px] text-gray-400">
            Last synced:{" "}
            {order.lastSyncedAt
              ? new Date(order.lastSyncedAt).toLocaleString("en-IN")
              : "-"}
          </p>
        </div>
      </div>
    </div>
  );
};

export default MyntraOrderDrawer;
