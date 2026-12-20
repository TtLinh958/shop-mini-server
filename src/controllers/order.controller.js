import * as Order from "../models/order.model.js";
import { HttpError } from "../utils/HttpError.js";

export async function getAll(req, res) {
  res.json(await Order.findAll(req.valid.query));
}

export async function create(req, res) {
  // userId luôn lấy từ token (req.user.id), không bao giờ tin body client gửi lên
  const order = await Order.create({ ...req.valid.body, userId: req.user.id });
  res.status(201).json(order);
}

export async function getMine(req, res) {
  res.json(await Order.findByUser(req.user.id));
}

export async function getById(req, res) {
  const order = await Order.findById(req.valid.params.id);
  // Nếu xem đơn của người khác (không phải chủ đơn và không phải admin) -> trả 404 để không lộ đơn
  if (!order || (order.userId !== req.user.id && req.user.role !== "admin")) {
    throw new HttpError(404, "Không tìm thấy đơn hàng");
  }
  res.json(order);
}

export async function updateStatus(req, res) {
  const order = await Order.updateStatus(
    req.valid.params.id,
    req.valid.body.status
  );
  res.json(order);
}

export async function cancelMine(req, res) {
  const order = await Order.cancelByUser(req.valid.params.id, req.user.id);
  res.json(order);
}
