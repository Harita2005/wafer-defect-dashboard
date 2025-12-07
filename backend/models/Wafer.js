const mongoose = require('mongoose');

const waferSchema = new mongoose.Schema({
  waferId: { type: String, required: true, unique: true },
  lotId: { type: String, required: true },
  device: { type: String, required: true },
  stage: { type: String, required: true },
  status: { 
    type: String, 
    enum: ['OPEN', 'IN_REVIEW', 'VERIFIED', 'CLOSED'],
    default: 'OPEN'
  },
  assignedTo: { type: String, default: null },
  reviewStart: { type: Date, default: null },
  reviewEnd: { type: Date, default: null },
  reviewTimeMinutes: { type: Number, default: 0 },
  notes: { type: String, default: '' },
  comments: [{
    text: String,
    author: String,
    timestamp: { type: Date, default: Date.now }
  }]
}, { 
  timestamps: true 
});

// Auto-compute review time when status changes to VERIFIED
waferSchema.pre('save', function(next) {
  if (this.isModified('status')) {
    if (this.status === 'IN_REVIEW' && !this.reviewStart) {
      this.reviewStart = new Date();
    }
    if (this.status === 'VERIFIED' && this.reviewStart && !this.reviewEnd) {
      this.reviewEnd = new Date();
      this.reviewTimeMinutes = Math.round((this.reviewEnd - this.reviewStart) / 60000);
    }
  }
  next();
});

module.exports = mongoose.model('Wafer', waferSchema);
