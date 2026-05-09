const router = require('express').Router();
const Lead = require('../models/Lead');

// GET all leads
router.get('/', async (req, res) => {
  try {
    const leads = await Lead.find().sort('-createdAt');
    res.json(leads);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST create new lead
router.post('/', async (req, res) => {
  try {
    const lead = await Lead.create(req.body);
    res.status(201).json(lead);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// PATCH update lead (status etc)
router.patch('/:id', async (req, res) => {
  try {
    const lead = await Lead.findByIdAndUpdate(
      req.params.id, req.body, { new: true }
    );
    res.json(lead);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// POST add note to a lead
router.post('/:id/notes', async (req, res) => {
  try {
    const lead = await Lead.findById(req.params.id);
    lead.notes.push({ text: req.body.text });
    await lead.save();
    res.json(lead);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// DELETE a lead
router.delete('/:id', async (req, res) => {
  try {
    await Lead.findByIdAndDelete(req.params.id);
    res.json({ message: 'Lead deleted' });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

module.exports = router;