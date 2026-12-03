import { useEffect, useState } from "react";
import axios from "axios";

const ProductInformation = ({
  items,
  handleItemChange,
  addItem,
  removeItem,
}) => {
  const handleProductSelection = (index, e) => {
    const selectedProduct = products.find(
      (product) => product.productName === e.target.value,
    );

    const unitPrice = Number(
      selectedProduct?.price ?? selectedProduct?.sellingPrice ?? 0,
    );

    handleItemChange(index, {
      target: {
        name: "productName",
        value: e.target.value,
      },
    });

    handleItemChange(index, {
      target: {
        name: "unitPrice",
        value: unitPrice,
      },
    });

    handleItemChange(index, {
      target: {
        name: "itemTotal",
        value: Number(items[index].quantity || 1) * unitPrice,
      },
    });
  };

  const [products, setProducts] = useState([]);
  const [loadingProducts, setLoadingProducts] = useState(false);

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        setLoadingProducts(true);

        const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000";

        const token = localStorage.getItem("token");

        const response = await axios.get(`${API_URL}/api/products`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        const productList = Array.isArray(response.data)
          ? response.data
          : response.data.products || [];

        setProducts(productList);
      } catch (error) {
        console.error("Error fetching products:", error);
      } finally {
        setLoadingProducts(false);
      }
    };

    fetchProducts();
  }, []);

  return (
    <section className="bg-white p-4 rounded-xl shadow-sm border border-gray-100">
      <div className="flex justify-between items-center mb-1">
        <h2 className="text-start text-lg font-semibold">
          Product Information
        </h2>

        <button
          type="button"
          onClick={addItem}
          className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg text-sm"
        >
          + Add Product
        </button>
      </div>

      {items.map((item, index) => {
        return (
          <div
            key={index}
            className="border border-gray-200 rounded-xl p-4 mb-4"
          >
            {/* Product Header */}

            <div className="flex justify-between items-center mb-4">
              <h3 className="font-medium text-gray-800">Product {index + 1}</h3>

              {items.length > 1 && (
                <button
                  type="button"
                  onClick={() => removeItem(index)}
                  className="text-red-600 hover:text-red-700 text-sm"
                >
                  Remove
                </button>
              )}
            </div>

            {/* Product Fields */}

            <div className="grid grid-cols-1 md:grid-cols-[2.5fr_1fr_1.2fr_1.2fr] gap-4 items-end">
              {/* Product Name */}

              <div>
                <label className="block text-sm font-medium mb-2">
                  Product Name *
                </label>

                <select
                  name="productName"
                  value={item.productName}
                  onChange={(e) => handleProductSelection(index, e)}
                  required
                  className="w-full h-8 px-3 text-xs border border-gray-300 rounded-lg outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="">
                    {loadingProducts ? "Loading products..." : "Select product"}
                  </option>

                  {products.map((product) => (
                    <option key={product._id} value={product.productName}>
                      {product.productName}
                    </option>
                  ))}
                </select>
              </div>

              {/* Quantity */}

              <div>
                <label className="block text-sm font-medium mb-2">
                  Quantity *
                </label>

                <input
                  type="number"
                  name="quantity"
                  min="1"
                  step="1"
                  value={item.quantity}
                  onChange={(e) => handleItemChange(index, e)}
                  required
                  className="w-full h-8 px-3 text-xs border border-gray-300 rounded-lg outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              {/* Unit Price */}

              <div>
                <label className="block text-sm font-medium mb-2">
                  Unit Price (₹) *
                </label>

                <input
                  type="number"
                  name="unitPrice"
                  min="0"
                  step="0.01"
                  value={item.unitPrice}
                  onChange={(e) => handleItemChange(index, e)}
                  required
                  placeholder="Enter unit price"
                  className="w-full h-8 px-3 text-xs border border-gray-300 rounded-lg outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              {/* Item Total */}

              <div className="flex justify-end mt-4">
                <div className="w-full md:w-[250px]">
                  <label className="block text-sm font-medium mb-2">
                    Item Total (₹) *
                  </label>

                  <input
                    type="number"
                    name="itemTotal"
                    min="0"
                    step="0.01"
                    value={item.itemTotal ?? ""}
                    onChange={(e) => handleItemChange(index, e)}
                    required
                    placeholder="Enter item total"
                    className="w-full h-8 px-3 text-xs border border-gray-300 rounded-lg outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>
            </div>
          </div>
        );
      })}
    </section>
  );
};

export default ProductInformation;
