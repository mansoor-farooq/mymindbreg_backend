const express = require('express');
const router = express.Router();
const UserModel = require('../models/userModel');
const NoteModel = require('../models/noteModel');

// Serve Admin Dashboard HTML using EJS
router.get('/', async (req, res) => {
  try {
    const users = await UserModel.findAll();
    const notes = await NoteModel.findAll();
    
    res.render('admin/dashboard', {
      usersCount: users.length,
      notesCount: notes.length,
      users: users
    });
  } catch (error) {
    console.error(error);
    res.status(500).send('Error loading admin dashboard');
  }
});

module.exports = router;
