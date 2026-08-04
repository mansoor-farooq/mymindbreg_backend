const LedgerModel = require('../models/ledgerModel');

exports.addEntry = async (req, res) => {
  try {
    const { user_id, type, amount, category, note, date, is_recurring, attached_photo_path } = req.body;
    
    const entry = await LedgerModel.create({
      user_id,
      type,
      amount,
      category,
      note,
      date,
      is_recurring,
      attached_photo_path
    });

    res.status(201).json({ message: 'Ledger entry added', entry });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Server error while adding ledger entry' });
  }
};

exports.getEntries = async (req, res) => {
  try {
    const { user_id } = req.params;
    const entries = await LedgerModel.findByUserId(user_id);
    res.json({ entries });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Server error while fetching ledger entries' });
  }
};
