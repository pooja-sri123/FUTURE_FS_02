const mongoose = require('mongoose');

const NoteSchema = new mongoose.Schema({
  text: String,
  date: { type: Date, default: Date.now }
});

const LeadSchema = new mongoose.Schema({
  name:    { type: String, required: true },
  email:   { type: String, required: true },
  phone:   String,
  company: String,
  source:  { type: String, default: 'Website Form' },
  service: String,
  status:  {
    type: String,
    enum: ['new', 'contacted', 'converted', 'lost'],
    default: 'new'
  },
  notes: [NoteSchema]
}, { timestamps: true });

module.exports = mongoose.model('Lead', LeadSchema);