const mongoose = require('mongoose');

const housingOptionSchema = new mongoose.Schema(
  {
    requestId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'HousingRequest',
      required: true,
      index: true,
    },
    supplierId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    status: {
      type: String,
      enum: ['submitted', 'selected', 'declined', 'withdrawn'],
      default: 'submitted',
    },

    propertyName: { type: String, required: true, trim: true },
    streetAddress: { type: String, required: true, trim: true },
    unitNumber: { type: String, default: '', trim: true },
    city: { type: String, required: true, trim: true },
    stateRegion: { type: String, required: true, trim: true },
    postalCode: { type: String, required: true, trim: true },
    country: { type: String, required: true, trim: true },

    availableFrom: { type: Date, required: true },
    availableTo: { type: Date, required: true },
    offeredRate: { type: Number, required: true, min: 0 },
    rateType: { type: String, enum: ['nightly', 'monthly'], required: true },
    currency: { type: String, default: 'USD', trim: true },
    rateIncludes: { type: String, default: '', trim: true },

    bedrooms: { type: Number, required: true, min: 0 },
    bathrooms: { type: Number, required: true, min: 0 },
    furnished: {
      type: String,
      enum: ['yes', 'no', 'preferred'],
      required: true,
    },
    maxOccupancy: { type: Number, required: true, min: 1 },
    amenities: [{ type: String }],

    petsAllowed: { type: Boolean, required: true },
    maxPets: { type: Number, default: null },
    petSizeBreedLimits: { type: String, default: '', trim: true },
    petFee: { type: String, default: '', trim: true },

    parkingAvailable: { type: Boolean, required: true },
    parkingSpaces: { type: Number, default: null },
    parkingType: {
      type: String,
      enum: ['covered', 'garage', 'either', 'street', ''],
      default: '',
    },
    parkingFee: {
      type: String,
      enum: ['included', 'extra', ''],
      default: '',
    },

    housekeeping: {
      type: String,
      enum: ['none', 'weekly', 'biweekly', 'monthly'],
      required: true,
    },
    accessibilityFeatures: { type: String, default: '', trim: true },
    supplierNotes: { type: String, default: '', maxlength: 900 },
  },
  { timestamps: true }
);

housingOptionSchema.index({ requestId: 1, supplierId: 1 });

module.exports = mongoose.model('HousingOption', housingOptionSchema);
