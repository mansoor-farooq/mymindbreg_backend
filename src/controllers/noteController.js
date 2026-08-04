const NoteModel = require('../models/noteModel');
const DocumentModel = require('../models/documentModel');

exports.createNote = async (req, res) => {
  try {
    const { user_id, title, description, type, category, tags, reminder_date_time, document_details } = req.body;
    // document_details would include file_name, file_path, folder, total_pages, cover_thumbnail

    // Create Note
    const note = await NoteModel.create({
      user_id,
      title,
      description,
      type,
      category,
      tags,
      reminder_date_time
    });

    // If it's a Document, also create a record in documents table
    if (type === 'DOCUMENT' && document_details) {
      await DocumentModel.create({
        note_id: note.id,
        ...document_details
      });
    }

    res.status(201).json({ message: 'Note created successfully', note });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Server error while creating note' });
  }
};

exports.getNotesByUser = async (req, res) => {
  try {
    const { user_id } = req.params;
    const notes = await NoteModel.findByUserId(user_id);
    res.json({ notes });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Server error while fetching notes' });
  }
};

exports.deleteNote = async (req, res) => {
  try {
    const { id } = req.params;
    const { user_id } = req.body; // In a real app, user_id comes from JWT token

    const deletedNote = await NoteModel.softDelete(id, user_id);
    if (!deletedNote) {
      return res.status(404).json({ error: 'Note not found or already deleted' });
    }

    res.json({ message: 'Note moved to trash successfully', note: deletedNote });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Server error while deleting note' });
  }
};
