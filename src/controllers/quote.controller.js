import * as Quote from "../models/quote.model.js";
import { HttpError } from "../utils/HttpError.js";

export async function create(req, res) {
  const quote = await Quote.create(req.valid.body);
  res.status(201).json(quote);
}

export async function getAll(req, res) {
  res.json(await Quote.findAll(req.valid.query));
}

export async function updateStatus(req, res) {
  const quote = await Quote.updateStatus(
    req.valid.params.id,
    req.valid.body.status
  );
  if (!quote) throw new HttpError(404, "Không tìm thấy yêu cầu báo giá");
  res.json(quote);
}
