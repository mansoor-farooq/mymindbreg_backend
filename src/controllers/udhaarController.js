const UdhaarModel = require('../models/udhaarModel');

exports.addUdhaar = async (req, res) => {
  try {
    const { user_id, person_name, amount, type, due_date, note } = req.body;
    
    const udhaar = await UdhaarModel.create({
      user_id,
      person_name,
      amount,
      type,
      due_date,
      note
    });

    res.status(201).json({ message: 'Udhaar record created', udhaar });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Server error while creating udhaar record' });
  }
};

exports.getUdhaars = async (req, res) => {
  try {
    const { user_id } = req.params;
    const udhaars = await UdhaarModel.findByUserId(user_id);
    res.json({ udhaars });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Server error while fetching udhaars' });
  }
};

exports.settleUdhaar = async (req, res) => {
  try {
    const { id } = req.params;
    const { user_id } = req.body; // In real app from JWT

    const settled = await UdhaarModel.markSettled(id, user_id);
    if (!settled) {
      return res.status(404).json({ error: 'Record not found' });
    }

    res.json({ message: 'Udhaar marked as settled', udhaar: settled });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Server error while settling udhaar' });
  }
};
