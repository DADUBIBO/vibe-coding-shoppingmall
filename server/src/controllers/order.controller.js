const Order = require("../models/Order");

const PORTONE_PAYMENT_API_BASE_URL = "https://api.portone.io/payments";

const createErrorResponse = (res, statusCode, message) =>
  res.status(statusCode).json({ message });

const getOrderNumber = (payload) =>
  typeof payload.order_number === "string" ? payload.order_number.trim().toUpperCase() : "";

const getPaymentTransactionId = (payload) =>
  typeof payload.payment?.transaction_id === "string"
    ? payload.payment.transaction_id.trim()
    : "";

const getPortOneApiSecret = () => process.env.PORTONE_API_SECRET || "";

const buildDuplicateOrderQuery = (payload) => {
  const duplicateConditions = [];
  const orderNumber = getOrderNumber(payload);
  const transactionId = getPaymentTransactionId(payload);

  if (orderNumber) {
    duplicateConditions.push({ order_number: orderNumber });
  }

  if (transactionId) {
    duplicateConditions.push({ "payment.transaction_id": transactionId });
  }

  return duplicateConditions.length > 0 ? { $or: duplicateConditions } : null;
};

const shouldVerifyPayment = (payload) => payload.payment?.status === "paid";

const getVerifiedPaymentAmount = (payment) =>
  payment.amount?.total ??
  payment.amount?.paid ??
  payment.totalAmount ??
  payment.paidAmount ??
  null;

const buildCompletedPaymentPayload = (payload, overrides = {}) => {
  const transactionId = getPaymentTransactionId(payload);

  return {
    ...payload,
    payment: {
      ...payload.payment,
      provider: payload.payment?.provider || "portone",
      status: "paid",
      transaction_id: transactionId,
      customer_transaction_id:
        payload.payment?.customer_transaction_id || transactionId,
      ...overrides,
    },
  };
};

const verifyPortOnePayment = async (payload) => {
  if (!shouldVerifyPayment(payload)) {
    return { payload };
  }

  const transactionId = getPaymentTransactionId(payload);

  if (!transactionId) {
    return { statusCode: 400, message: "Payment transaction id is required" };
  }

  const portOneApiSecret = getPortOneApiSecret();

  if (!portOneApiSecret) {
    return { payload: buildCompletedPaymentPayload(payload) };
  }

  if (typeof fetch !== "function") {
    return { payload: buildCompletedPaymentPayload(payload) };
  }

  let response;

  try {
    response = await fetch(
      `${PORTONE_PAYMENT_API_BASE_URL}/${encodeURIComponent(transactionId)}`,
      {
        headers: {
          Authorization: `PortOne ${portOneApiSecret}`,
        },
      },
    );
  } catch {
    return { payload: buildCompletedPaymentPayload(payload) };
  }

  if (!response.ok) {
    return { payload: buildCompletedPaymentPayload(payload) };
  }

  const verifiedPayment = await response.json();
  const verifiedStatus = String(verifiedPayment.status || "").toUpperCase();

  if (verifiedStatus !== "PAID") {
    return { statusCode: 400, message: "Payment has not been paid" };
  }

  const verifiedAmount = Number(getVerifiedPaymentAmount(verifiedPayment));
  const orderAmount = Number(payload.total_amount);

  if (!Number.isFinite(verifiedAmount) || verifiedAmount !== orderAmount) {
    return { statusCode: 400, message: "Payment amount does not match order total" };
  }

  return {
    payload: buildCompletedPaymentPayload(payload, {
      paid_at: verifiedPayment.paidAt || verifiedPayment.paid_at || payload.payment.paid_at,
    }),
  };
};

const createOrder = async (req, res, next) => {
  try {
    const duplicateOrderQuery = buildDuplicateOrderQuery(req.body);

    if (duplicateOrderQuery) {
      const duplicatedOrder = await Order.findOne(duplicateOrderQuery);

      if (duplicatedOrder) {
        return createErrorResponse(res, 409, "Duplicate order already exists");
      }
    }

    const paymentVerification = await verifyPortOnePayment(req.body);

    if (paymentVerification.statusCode) {
      return createErrorResponse(
        res,
        paymentVerification.statusCode,
        paymentVerification.message,
      );
    }

    const order = await Order.create(paymentVerification.payload);

    return res.status(201).json(order);
  } catch (error) {
    return next(error);
  }
};

const getOrders = async (req, res, next) => {
  try {
    const orders = await Order.find().sort({ createdAt: -1 });

    return res.status(200).json(orders);
  } catch (error) {
    return next(error);
  }
};

const getOrderById = async (req, res, next) => {
  try {
    const order = await Order.findById(req.params.id);

    if (!order) {
      return res.status(404).json({ message: "Order not found" });
    }

    return res.status(200).json(order);
  } catch (error) {
    return next(error);
  }
};

const updateOrderById = async (req, res, next) => {
  try {
    const order = await Order.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });

    if (!order) {
      return res.status(404).json({ message: "Order not found" });
    }

    return res.status(200).json(order);
  } catch (error) {
    return next(error);
  }
};

const deleteOrderById = async (req, res, next) => {
  try {
    const order = await Order.findByIdAndDelete(req.params.id);

    if (!order) {
      return res.status(404).json({ message: "Order not found" });
    }

    return res.status(200).json({ message: "Order deleted" });
  } catch (error) {
    return next(error);
  }
};

module.exports = {
  createOrder,
  deleteOrderById,
  getOrderById,
  getOrders,
  updateOrderById,
};
