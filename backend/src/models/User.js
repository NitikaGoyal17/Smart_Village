// src/models/User.js
// ─────────────────────────────────────────────────────────────
// User model — Admin · Sarpanch · Officer · Villager
// ─────────────────────────────────────────────────────────────

const mongoose = require('mongoose');
const bcrypt   = require('bcryptjs');

const userSchema = new mongoose.Schema(
  {
    name: {
      type:     String,
      required: [true, 'Name is required'],
      trim:     true,
      minlength: 2,
      maxlength: 80,
    },
    username: {
      type:      String,
      required:  [true, 'Username is required'],
      unique:    true,
      lowercase: true,
      trim:      true,
      minlength: 3,
      maxlength: 30,
    },
    email: {
      type:     String,
      unique:   true,
      lowercase: true,
      trim:     true,
      match:    [/^\S+@\S+\.\S+$/, 'Invalid email format'],
      sparse:   true,
    },
    password: {
      type:     String,
      required: [true, 'Password is required'],
      minlength: 6,
      select:   false,   // never returned in queries unless explicitly selected
    },
    aadhar: {
      type:    String,
      unique:  true,
      sparse:  true,
      trim:    true,
      match:   [/^\d{12}$/, 'Aadhar must be 12 digits'],
    },
    phone: {
      type:  String,
      match: [/^[6-9]\d{9}$/, 'Invalid Indian phone number'],
    },
    role: {
      type:    String,
      enum:    ['admin', 'sarpanch', 'officer', 'villager'],
      default: 'villager',
    },
    village: {
      type: String,
      trim: true,
    },
    sector: {
      type: String,
      trim: true,
    },
    district: {
      type:    String,
      default: 'Ludhiana',
    },
    state: {
      type:    String,
      default: 'Punjab',
    },
    isActive: {
      type:    Boolean,
      default: true,
    },
    lastLogin: Date,
    profileImage: String,
    passwordChangedAt: Date,
    passwordResetToken: String,
    passwordResetExpires: Date,
  },
  {
    timestamps: true,
    toJSON:     { virtuals: true },
    toObject:   { virtuals: true },
  }
);

// ── Indexes ─────────────────────────────────────────────────
userSchema.index({ username: 1 });
userSchema.index({ email:    1 });
userSchema.index({ role:     1 });
userSchema.index({ village:  1 });

// ── Hash password before save ───────────────────────────────
userSchema.pre('save', async function (next) {
  if (!this.isModified('password')) return next();
  this.password = await bcrypt.hash(this.password, Number(process.env.BCRYPT_SALT) || 12);
  if (!this.isNew) this.passwordChangedAt = Date.now();
  next();
});

// ── Instance methods ────────────────────────────────────────
userSchema.methods.comparePassword = async function (candidatePassword) {
  return bcrypt.compare(candidatePassword, this.password);
};

userSchema.methods.changedPasswordAfter = function (jwtIssuedAt) {
  if (this.passwordChangedAt) {
    return parseInt(this.passwordChangedAt.getTime() / 1000, 10) > jwtIssuedAt;
  }
  return false;
};

// ── Remove sensitive fields from toJSON ─────────────────────
userSchema.methods.toSafeObject = function () {
  const obj = this.toObject();
  delete obj.password;
  delete obj.passwordResetToken;
  delete obj.passwordResetExpires;
  return obj;
};

module.exports = mongoose.model('User', userSchema);
