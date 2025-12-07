const mongoose = require('mongoose');

const defectSchema = new mongoose.Schema({
  waferId: { type: String, required: true, index: true },
  x: { type: Number, required: true },
  y: { type: Number, required: true },
  radius: { type: Number, default: 4 },
  defectType: { type: String, required: true },
  severity: { 
    type: String, 
    enum: ['LOW', 'MED', 'HIGH'],
    required: true 
  },
  classified: { type: Boolean, default: false }
}, { 
  timestamps: true 
});

module.exports = mongoose.model('Defect', defectSchema);
