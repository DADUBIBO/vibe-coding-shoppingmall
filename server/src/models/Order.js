const mongoose = require("mongoose");

const ORDER_STATUSES = ["pending", "confirmed", "cancelled"];
const PAYMENT_METHODS = [
  "card",
  "bank_transfer",
  "kakao_pay",
  "naver_pay",
  "toss_pay",
];
const PAYMENT_STATUSES = ["pending", "paid", "failed", "cancelled", "refunded"];

const orderItemSchema = new mongoose.Schema(
  {
    product: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Product",
      set(value) {
        return mongoose.Types.ObjectId.isValid(value) ? value : undefined;
      },
    },
    sku: {
      type: String,
      required: true,
      trim: true,
      uppercase: true,
    },
    name: {
      type: String,
      required: true,
      trim: true,
    },
    unit_price: {
      type: Number,
      required: true,
      min: 0,
    },
    quantity: {
      type: Number,
      required: true,
      min: 1,
      default: 1,
    },
    line_total: {
      type: Number,
      required: true,
      min: 0,
    },
  },
  {
    _id: false,
  },
);

const shippingAddressSchema = new mongoose.Schema(
  {
    recipient_name: {
      type: String,
      trim: true,
    },
    phone: {
      type: String,
      trim: true,
    },
    postal_code: {
      type: String,
      trim: true,
    },
    address_line1: {
      type: String,
      trim: true,
    },
    address_line2: {
      type: String,
      trim: true,
    },
    delivery_message: {
      type: String,
      trim: true,
    },
  },
  {
    _id: false,
  },
);

const paymentSchema = new mongoose.Schema(
  {
    method: {
      type: String,
      required: true,
      enum: PAYMENT_METHODS,
    },
    status: {
      type: String,
      required: true,
      enum: PAYMENT_STATUSES,
      default: "pending",
    },
    provider: {
      type: String,
      trim: true,
    },
    transaction_id: {
      type: String,
      trim: true,
    },
    customer_transaction_id: {
      type: String,
      trim: true,
    },
    paid_at: {
      type: Date,
    },
    provider_response: {
      type: mongoose.Schema.Types.Mixed,
    },
  },
  {
    _id: false,
  },
);

const orderSchema = new mongoose.Schema(
  {
    order_number: {
      type: String,
      required: true,
      trim: true,
      uppercase: true,
      unique: true,
    },
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
    },
    items: {
      type: [orderItemSchema],
      required: true,
      validate: {
        validator(items) {
          return items.length > 0;
        },
        message: "Order must include at least one item",
      },
    },
    shipping_address: {
      type: shippingAddressSchema,
      required: true,
    },
    payment: {
      type: paymentSchema,
      required: true,
    },
    order_status: {
      type: String,
      required: true,
      enum: ORDER_STATUSES,
      default: "pending",
    },
    subtotal: {
      type: Number,
      required: true,
      min: 0,
    },
    shipping_fee: {
      type: Number,
      required: true,
      min: 0,
      default: 0,
    },
    discount_amount: {
      type: Number,
      required: true,
      min: 0,
      default: 0,
    },
    total_amount: {
      type: Number,
      required: true,
      min: 0,
    },
  },
  {
    timestamps: true,
  },
);

module.exports = mongoose.models.Order || mongoose.model("Order", orderSchema);
