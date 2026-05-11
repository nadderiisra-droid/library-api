const { validationResult } = require('express-validator');
const Book = require('../models/Book');

const getAllBooks = async (req, res) => {
  try {
    const { genre, available, page = 1, limit = 10 } = req.query;
    const filter = {};
    if (genre) filter.genre = genre;
    if (available !== undefined) filter.available = available === 'true';
    const total = await Book.countDocuments(filter);
    const books = await Book.find(filter).populate('addedBy', 'name email').skip((page - 1) * limit).limit(Number(limit));
    res.status(200).json({ total, page: Number(page), data: books });
  } catch (err) { res.status(500).json({ message: err.message }); }
};

const getBookById = async (req, res) => {
  try {
    const book = await Book.findById(req.params.id).populate('addedBy', 'name email');
    if (!book) return res.status(404).json({ message: 'Livre introuvable.' });
    res.status(200).json({ data: book });
  } catch (err) { res.status(500).json({ message: err.message }); }
};

const createBook = async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(422).json({ errors: errors.array() });
  try {
    if (await Book.findOne({ isbn: req.body.isbn }))
      return res.status(400).json({ message: 'ISBN déjà existant.' });
    const book = await Book.create({ ...req.body, addedBy: req.user.id });
    res.status(201).json({ data: book });
  } catch (err) { res.status(500).json({ message: err.message }); }
};

const updateBook = async (req, res) => {
  try {
    const book = await Book.findByIdAndUpdate(req.params.id, { $set: req.body }, { new: true, runValidators: true });
    if (!book) return res.status(404).json({ message: 'Livre introuvable.' });
    res.status(200).json({ data: book });
  } catch (err) { res.status(500).json({ message: err.message }); }
};

const deleteBook = async (req, res) => {
  try {
    const book = await Book.findByIdAndDelete(req.params.id);
    if (!book) return res.status(404).json({ message: 'Livre introuvable.' });
    res.status(204).send();
  } catch (err) { res.status(500).json({ message: err.message }); }
};

const getStats = async (req, res) => {
  try {
    const total = await Book.countDocuments();
    const available = await Book.countDocuments({ available: true });
    const byGenre = await Book.aggregate([{ $group: { _id: '$genre', count: { $sum: 1 } } }]);
    res.status(200).json({ total, availablePercentage: total ? ((available / total) * 100).toFixed(1) + '%' : '0%', byGenre });
  } catch (err) { res.status(500).json({ message: err.message }); }
};

module.exports = { getAllBooks, getBookById, createBook, updateBook, deleteBook, getStats };