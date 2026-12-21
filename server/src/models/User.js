const mongoose = require('mongoose');

const userSchema = new mongoose.Schema(
  {
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    passwordHash: { type: String, default: null },
    role: {
      type: String,
      enum: ['admin', 'requester', 'supplier'],
      required: true,
    },
    status: {
      type: String,
      enum: ['invited', 'active', 'disabled'],
      default: 'active',
    },
    name: { type: String, default: '', trim: true },
    phone: { type: String, default: '', trim: true },
    company: { type: String, default: '', trim: true },
  },
  { timestamps: true }
);

userSchema.methods.toSafeJSON = function toSafeJSON() {
  return {
    id: this._id.toString(),
    email: this.email,
    role: this.role,
    status: this.status,
    name: this.name,
    phone: this.phone,
    company: this.company,
    createdAt: this.createdAt,
    updatedAt: this.updatedAt,
  };
};

module.exports = mongoose.model('User', userSchema);
