import * as Coupon from "../models/coupon.model.js";
import { HttpError } from "../utils/HttpError.js";

export async function getPublic(req, res) {
  res.json(await Coupon.findPublic());
}

export async function check(req, res) {
  const { code, subtotal } = req.valid.body;
  const coupon = await Coupon.findByCode(code);
  const discountAmount = Coupon.computeDiscount(coupon, subtotal);
  res.json({
    coupon,
    discountAmount,
    finalTotal: Math.max(0, subtotal - discountAmount),
  });
}

export async function getAll(req, res) {
  res.json(await Coupon.findAll());
}

export async function create(req, res) {
  const coupon = await Coupon.create(req.valid.body);
  res.status(201).json(coupon);
}

export async function toggle(req, res) {
  const coupon = await Coupon.toggleActive(req.valid.params.id);
  if (!coupon) throw new HttpError(404, "Không tìm thấy mã giảm giá");
  res.json(coupon);
}

export async function remove(req, res) {
  const deleted = await Coupon.remove(req.valid.params.id);
  if (!deleted) throw new HttpError(404, "Không tìm thấy mã giảm giá");
  res.status(204).end();
}
