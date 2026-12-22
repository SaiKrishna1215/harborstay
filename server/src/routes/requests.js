const express = require('express');
const HousingRequest = require('../models/HousingRequest');
const HousingOption = require('../models/HousingOption');
const { authenticate, requireRole } = require('../middleware/auth');
const { validateRequestPayload, validateOptionPayload } = require('../utils/validation');

const router = express.Router();

router.use(authenticate);

function serializeRequest(doc) {
  const obj = doc.toObject({ virtuals: false });
  obj.id = obj._id.toString();
  obj.requesterId = obj.requesterId?._id
    ? obj.requesterId._id.toString()
    : obj.requesterId?.toString();
  if (obj.selectedOptionId) obj.selectedOptionId = obj.selectedOptionId.toString();
  delete obj._id;
  delete obj.__v;
  return obj;
}

function serializeOption(doc) {
  const obj = doc.toObject({ virtuals: false });
  obj.id = obj._id.toString();
  obj.requestId = obj.requestId?._id ? obj.requestId._id.toString() : obj.requestId?.toString();
  const populatedSupplier =
    obj.supplierId &&
    typeof obj.supplierId === 'object' &&
    (obj.supplierId.email || obj.supplierId.role);
  if (populatedSupplier) {
    obj.supplier = {
      id: obj.supplierId._id.toString(),
      name: obj.supplierId.name,
      email: obj.supplierId.email,
      company: obj.supplierId.company,
      phone: obj.supplierId.phone,
    };
    obj.supplierId = obj.supplierId._id.toString();
  } else if (obj.supplierId) {
    obj.supplierId = obj.supplierId.toString();
  }
  delete obj._id;
  delete obj.__v;
  return obj;
}

router.get('/', requireRole('requester', 'supplier'), async (req, res) => {
  if (req.user.role === 'requester') {
    const requests = await HousingRequest.find({ requesterId: req.user._id }).sort({ createdAt: -1 });
    return res.json({ requests: requests.map(serializeRequest) });
  }

  const requests = await HousingRequest.find({
    status: { $in: ['open', 'options_received'] },
  }).sort({ createdAt: -1 });
  res.json({ requests: requests.map(serializeRequest) });
});

router.post('/', requireRole('requester'), async (req, res) => {
  const { data, errors } = validateRequestPayload(req.body);
  if (errors) return res.status(400).json({ error: 'Validation failed', errors });

  const request = await HousingRequest.create({
    ...data,
    requesterId: req.user._id,
    status: 'open',
  });
  res.status(201).json({ request: serializeRequest(request) });
});

router.get('/:id', requireRole('requester', 'supplier'), async (req, res) => {
  const request = await HousingRequest.findById(req.params.id);
  if (!request) return res.status(404).json({ error: 'Request not found' });

  if (req.user.role === 'requester') {
    if (request.requesterId.toString() !== req.user._id.toString()) {
      return res.status(403).json({ error: 'You do not have access to this request' });
    }
    const options = await HousingOption.find({ requestId: request._id })
      .populate('supplierId', 'name email company phone')
      .sort({ createdAt: 1 });
    return res.json({
      request: serializeRequest(request),
      options: options.map(serializeOption),
    });
  }

  const ownOptions = await HousingOption.find({
    requestId: request._id,
    supplierId: req.user._id,
  }).sort({ createdAt: -1 });
  const ownOption =
    ownOptions.find((option) => option.status === 'submitted' || option.status === 'selected') ||
    ownOptions[0] ||
    null;
  const visible = ['open', 'options_received'].includes(request.status) || ownOptions.length > 0;
  if (!visible) {
    return res.status(403).json({ error: 'You do not have access to this request' });
  }

  res.json({
    request: serializeRequest(request),
    myOption: ownOption ? serializeOption(ownOption) : null,
  });
});

router.patch('/:id/cancel', requireRole('requester'), async (req, res) => {
  const request = await HousingRequest.findById(req.params.id);
  if (!request) return res.status(404).json({ error: 'Request not found' });
  if (request.requesterId.toString() !== req.user._id.toString()) {
    return res.status(403).json({ error: 'You do not have access to this request' });
  }
  if (!['open', 'options_received'].includes(request.status)) {
    return res.status(400).json({ error: 'This request can no longer be cancelled' });
  }

  request.status = 'cancelled';
  await request.save();
  await HousingOption.updateMany(
    { requestId: request._id, status: 'submitted' },
    { $set: { status: 'declined' } }
  );

  res.json({ request: serializeRequest(request) });
});

router.post('/:id/select-option', requireRole('requester'), async (req, res) => {
  const optionId = req.body.optionId;
  if (!optionId) return res.status(400).json({ error: 'optionId is required' });

  const request = await HousingRequest.findById(req.params.id);
  if (!request) return res.status(404).json({ error: 'Request not found' });
  if (request.requesterId.toString() !== req.user._id.toString()) {
    return res.status(403).json({ error: 'You do not have access to this request' });
  }
  if (!['open', 'options_received'].includes(request.status)) {
    return res.status(400).json({ error: 'An option cannot be selected for this request' });
  }

  const option = await HousingOption.findOne({
    _id: optionId,
    requestId: request._id,
    status: 'submitted',
  });
  if (!option) return res.status(404).json({ error: 'Option not found' });

  option.status = 'selected';
  await option.save();

  await HousingOption.updateMany(
    { requestId: request._id, _id: { $ne: option._id }, status: 'submitted' },
    { $set: { status: 'declined' } }
  );

  request.status = 'selected';
  request.selectedOptionId = option._id;
  await request.save();

  const options = await HousingOption.find({ requestId: request._id })
    .populate('supplierId', 'name email company phone')
    .sort({ createdAt: 1 });

  res.json({
    request: serializeRequest(request),
    options: options.map(serializeOption),
  });
});

router.post('/:id/options', requireRole('supplier'), async (req, res) => {
  const request = await HousingRequest.findById(req.params.id);
  if (!request) return res.status(404).json({ error: 'Request not found' });
  if (!['open', 'options_received'].includes(request.status)) {
    return res.status(400).json({ error: 'This request is no longer accepting options' });
  }

  const existing = await HousingOption.findOne({
    requestId: request._id,
    supplierId: req.user._id,
    status: { $in: ['submitted', 'selected'] },
  });
  if (existing) {
    return res.status(409).json({ error: 'You have already submitted an option for this request' });
  }

  const { data, errors } = validateOptionPayload(req.body);
  if (errors) return res.status(400).json({ error: 'Validation failed', errors });

  const option = await HousingOption.create({
    ...data,
    requestId: request._id,
    supplierId: req.user._id,
    status: 'submitted',
  });

  if (request.status === 'open') {
    request.status = 'options_received';
    await request.save();
  }

  res.status(201).json({ option: serializeOption(option), request: serializeRequest(request) });
});

module.exports = { router, serializeRequest, serializeOption };
