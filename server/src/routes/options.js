const express = require('express');
const HousingOption = require('../models/HousingOption');
const HousingRequest = require('../models/HousingRequest');
const { authenticate, requireRole } = require('../middleware/auth');
const { serializeOption } = require('./requests');

const router = express.Router();

router.use(authenticate, requireRole('supplier'));

router.get('/', async (req, res) => {
  const options = await HousingOption.find({ supplierId: req.user._id })
    .populate('requestId')
    .sort({ createdAt: -1 });

  res.json({
    options: options.map((option) => {
      const serialized = serializeOption(option);
      if (option.requestId && typeof option.requestId === 'object') {
        serialized.request = {
          id: option.requestId._id.toString(),
          destinationCity: option.requestId.destinationCity,
          stateRegion: option.requestId.stateRegion,
          country: option.requestId.country,
          checkInDate: option.requestId.checkInDate,
          checkOutDate: option.requestId.checkOutDate,
          status: option.requestId.status,
          fullName: option.requestId.fullName,
        };
        serialized.requestId = option.requestId._id.toString();
      }
      return serialized;
    }),
  });
});

router.patch('/:id/withdraw', async (req, res) => {
  const option = await HousingOption.findById(req.params.id);
  if (!option) return res.status(404).json({ error: 'Option not found' });
  if (option.supplierId.toString() !== req.user._id.toString()) {
    return res.status(403).json({ error: 'You do not have access to this option' });
  }
  if (option.status !== 'submitted') {
    return res.status(400).json({ error: 'Only submitted options can be withdrawn' });
  }

  const request = await HousingRequest.findById(option.requestId);
  if (!request || !['open', 'options_received'].includes(request.status)) {
    return res.status(400).json({ error: 'This option can no longer be withdrawn' });
  }

  option.status = 'withdrawn';
  await option.save();

  const remaining = await HousingOption.countDocuments({
    requestId: request._id,
    status: 'submitted',
  });
  if (remaining === 0 && request.status === 'options_received') {
    request.status = 'open';
    await request.save();
  }

  res.json({ option: serializeOption(option) });
});

module.exports = router;
