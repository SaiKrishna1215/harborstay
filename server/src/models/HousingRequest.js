const mongoose = require('mongoose');

const housingRequestSchema = new mongoose.Schema(
  {
    requesterId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    status: {
      type: String,
      enum: ['open', 'options_received', 'selected', 'cancelled'],
      default: 'open',
      index: true,
    },
    selectedOptionId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'HousingOption',
      default: null,
    },

    fullName: { type: String, required: true, trim: true },
    email: { type: String, required: true, trim: true, lowercase: true },
    phone: { type: String, required: true, trim: true },
    company: { type: String, default: '', trim: true },

    destinationCity: { type: String, required: true, trim: true },
    stateRegion: { type: String, required: true, trim: true },
    country: { type: String, required: true, trim: true },
    neighborhood: { type: String, default: '', trim: true },
    checkInDate: { type: Date, required: true },
    checkOutDate: { type: Date, required: true },
    lengthOfStay: { type: Number, required: true },
    unitsNeeded: { type: Number, default: 1, min: 1 },
    adults: { type: Number, required: true, min: 1 },
    children: { type: Number, required: true, min: 0 },

    bedrooms: { type: Number, required: true, min: 0 },
    bathrooms: { type: Number, required: true, min: 0 },
    furnished: {
      type: String,
      enum: ['yes', 'no', 'preferred'],
      required: true,
    },

    minPrice: { type: Number, required: true, min: 0 },
    maxPrice: { type: Number, required: true, min: 0 },
    rateType: { type: String, enum: ['nightly', 'monthly'], required: true },
    currency: { type: String, default: 'USD', trim: true },

    amenities: [{ type: String }],
    housekeeping: {
      type: String,
      enum: ['none', 'weekly', 'biweekly', 'monthly'],
      required: true,
    },

    bringingPets: { type: Boolean, required: true },
    petCount: { type: Number, default: null },
    petType: { type: String, default: '', trim: true },
    petBreed: { type: String, default: '', trim: true },
    petWeight: { type: String, default: '', trim: true },

    parkingNeeded: { type: Boolean, required: true },
    parkingSpaces: { type: Number, default: null },
    parkingType: {
      type: String,
      enum: ['covered', 'garage', 'either', ''],
      default: '',
    },

    accessibilityNeeds: { type: String, default: '', trim: true },
    comments: { type: String, default: '', maxlength: 900 },
  },
  { timestamps: true }
);

module.exports = mongoose.model('HousingRequest', housingRequestSchema);
