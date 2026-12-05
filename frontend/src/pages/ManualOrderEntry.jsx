import { useState } from "react";

import OrderInformation from "../components/manual-orders/OrderInformation";
import CustomerInformation from "../components/manual-orders/CustomerInformation";
import ProductInformation from "../components/manual-orders/ProductInformation";
import PaymentInformation from "../components/manual-orders/PaymentInformation";

import { createManualOrder } from "../services/manualOrderService";

const initialForm = {
  platform: "Shopify",
  orderId: "",
  orderDate: new Date().toLocaleDateString("en-CA"),
  orderStatus: "New",

  customerName: "",
  customerPhone: "",
  customerEmail: "",
  customerAddress: "",
  city: "",
  state: "",
  pincode: "",
  country: "India",

  paymentMethod: "COD",
  paymentStatus: "Pending",
  executiveName: "",
  courierPartner: "",
  trackingId: "",
  awbNumber: "",
  trackingUrl: "",

  shippingCharge: 0,
  discountAmount: 0,
  taxAmount: 0,

  notes: "",
};

const initialItem = {
  productName: "",
  sku: "",
  variant: "",
  quantity: 1,
  unitPrice: "",
  itemTotal: 0,
};

const ManualOrderEntry = () => {
  const [form, setForm] = useState(initialForm);

  const [items, setItems] = useState([{ ...initialItem }]);

  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState("");

  // HANDLE FORM INPUTS

  const handleChange = (e) => {
    const { name, value } = e.target;

    setForm((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  // HANDLE PRODUCT INPUTS

  const handleItemChange = (index, e) => {
    const { name, value } = e.target;

    setItems((prev) =>
      prev.map((item, i) => {
        if (i !== index) return item;

        const updatedItem = {
          ...item,
          [name]: value,
        };

        // Calculate Item Total automatically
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

  // ADD PRODUCT

  const addItem = () => {
    setItems((prev) => [...prev, { ...initialItem }]);
  };

  // REMOVE PRODUCT

  const removeItem = (index) => {
    setItems((prev) => prev.filter((_, i) => i !== index));
  };

  // CALCULATE SUBTOTAL

  const subtotal = items.reduce(
    (total, item) => total + Number(item.itemTotal || 0),
    0,
  );

  const shipping = Number(form.shippingCharge || 0);
  const discount = Number(form.discountAmount || 0);
  const tax = Number(form.taxAmount || 0);

  const totalAmount = Math.max(0, subtotal + shipping + tax - discount);

  // SUBMIT ORDER

  const handleSubmit = async (e) => {
    e.preventDefault();

    setMessage("");
    setMessageType("");

    if (!form.orderId.trim()) {
      setMessage("Please enter marketplace order ID");
      setMessageType("error");
      return;
    }

    if (!form.customerName.trim()) {
      setMessage("Please enter customer name");
      setMessageType("error");
      return;
    }

    if (items.length === 0) {
      setMessage("Please add at least one product");
      setMessageType("error");
      return;
    }

    const invalidItem = items.some(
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
      setMessage("Please check all product details");
      setMessageType("error");
      return;
    }

    if (invalidItem) {
      setMessage("Please check all product details");
      setMessageType("error");
      return;
    }

    if (
      !Number.isFinite(totalAmount) ||
      !Number.isFinite(shipping) ||
      !Number.isFinite(discount) ||
      !Number.isFinite(tax) ||
      shipping < 0 ||
      discount < 0 ||
      tax < 0 ||
      totalAmount <= 0
    ) {
      setMessage("Please enter valid order amounts");
      setMessageType("error");
      return;
    }

    const orderData = {
      ...form,
      executiveName: form.executiveName.trim(),
      amount: Number(totalAmount.toFixed(2)),

      shippingCharge: shipping,
      discountAmount: discount,
      taxAmount: tax,

      orderDate: new Date(`${form.orderDate}T12:00:00`).toISOString(),

      items: items.map((item) => ({
        ...item,
        quantity: Number(item.quantity),
        unitPrice: Number(item.unitPrice),
        itemTotal: Number(item.itemTotal),
      })),
    };

    try {
      setLoading(true);

      const response = await createManualOrder(orderData);

      setMessage(response.message || "Order saved successfully!");

      setMessageType("success");

      // RESET FORM AFTER SUCCESS

      setForm({
        ...initialForm,
        orderDate: new Date().toLocaleDateString("en-CA"),
      });

      setItems([{ ...initialItem }]);
    } catch (error) {
      setMessage(
        error.response?.data?.message ||
          "Unable to save order. Please try again.",
      );

      setMessageType("error");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 p-4 md:p-6">
      <div className="max-w-6xl mx-auto">
        {/* PAGE HEADER */}

        <div className="mb-6">
          <h1 className="text-2xl font-bold text-gray-800">
            Manual Order Entry
          </h1>
        </div>

        {/* SUCCESS / ERROR MESSAGE */}

        {message && (
          <div
            role="alert"
            className={`mb-5 p-4 rounded-lg ${
              messageType === "success"
                ? "bg-green-50 text-green-700 border border-green-200"
                : "bg-red-50 text-red-700 border border-red-200"
            }`}
          >
            {message}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* ORDER INFORMATION */}

          <OrderInformation form={form} handleChange={handleChange} />

          {/* CUSTOMER INFORMATION */}

          <CustomerInformation form={form} handleChange={handleChange} />

          {/* PRODUCT INFORMATION */}

          <ProductInformation
            items={items}
            handleItemChange={handleItemChange}
            addItem={addItem}
            removeItem={removeItem}
          />

          {/* PAYMENT INFORMATION */}

          <PaymentInformation form={form} handleChange={handleChange} />

          {/* ORDER TOTAL */}

          <section className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
            <h2 className="text-lg font-semibold mb-4">Order Summary</h2>

            <div className="space-y-3">
              <div className="flex justify-between text-gray-600">
                <span>Products Subtotal</span>
                <span>₹{subtotal.toFixed(2)}</span>
              </div>

              <div className="flex justify-between text-gray-600">
                <span>Shipping Charges</span>
                <span>₹{shipping.toFixed(2)}</span>
              </div>

              <div className="flex justify-between text-gray-600">
                <span>Tax</span>
                <span>₹{tax.toFixed(2)}</span>
              </div>

              <div className="flex justify-between text-gray-600">
                <span>Discount</span>
                <span>- ₹{discount.toFixed(2)}</span>
              </div>

              <hr />

              <div className="flex justify-between items-center">
                <span className="text-lg font-bold">Final Order Amount</span>

                <span className="text-2xl font-bold text-green-600">
                  ₹{totalAmount.toFixed(2)}
                </span>
              </div>
            </div>
          </section>

          {/* SUBMIT BUTTON */}

          <div className="flex justify-end gap-3 pb-8">
            <button
              type="button"
              disabled={loading}
              onClick={() => {
                setForm({
                  ...initialForm,
                  orderDate: new Date().toLocaleDateString("en-CA"),
                });
                setItems([{ ...initialItem }]);
                setMessage("");
                setMessageType("");
              }}
              className="px-6 py-3 rounded-lg border border-gray-300 bg-white hover:bg-gray-100"
            >
              Clear Form
            </button>

            <button
              type="submit"
              disabled={loading}
              className="px-8 py-3 rounded-lg bg-green-600 hover:bg-green-700 text-white font-medium disabled:opacity-50"
            >
              {loading ? "Saving Order..." : "Submit Order"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default ManualOrderEntry;
