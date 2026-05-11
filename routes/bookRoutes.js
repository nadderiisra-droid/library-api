const express = require('express');
const { body } = require('express-validator');
const { getAllBooks, getBookById, createBook, updateBook, deleteBook, getStats } = require('../controllers/bookController');
const { protect, restrictTo } = require('../middleware/authMiddleware');
const router = express.Router();

const bookValidation = [
  body('title').notEmpty().withMessage('Titre requis'),
  body('author').notEmpty().withMessage('Auteur requis'),
  body('isbn').notEmpty().withMessage('ISBN requis'),
  body('publishedAt').optional().isInt({ min: 1000, max: 9999 }).withMessage('Année invalide'),
];

router.get('/stats', protect, restrictTo('admin'), getStats);
router.get('/', getAllBooks);
router.get('/:id', getBookById);
router.post('/', protect, bookValidation, createBook);
router.put('/:id', protect, restrictTo('admin'), updateBook);
router.delete('/:id', protect, restrictTo('admin'), deleteBook);

module.exports = router;