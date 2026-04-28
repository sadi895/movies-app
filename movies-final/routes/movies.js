const express = require('express');
const router = express.Router();
const { body, validationResult } = require('express-validator');
const Movie = require('../models/Movie');
const { validateLogin, checkOwner } = require('../middleware/auth');

// Task 3 - router for movies
// GET /movies - list all movies
router.get('/', async (req, res) => {
  try {
    const movies = await Movie.find().sort({ createdAt: -1 });
    res.render('movies/index', { movies, errors: [], old: {} });
  } catch (err) {
    console.error(err);
    res.redirect('/');
  }
});

// Task 5 - POST /movies - add movie with validation
router.post(
  '/',
  validateLogin,
  [
    body('name').trim().notEmpty().withMessage('Movie name is required'),
    body('description').trim().notEmpty().withMessage('Description is required'),
    body('year')
      .notEmpty().withMessage('Year is required')
      .isInt({ min: 1888, max: new Date().getFullYear() })
      .withMessage('Please enter a valid year'),
    body('genres').trim().notEmpty().withMessage('Genre is required'),
    body('rating')
      .notEmpty().withMessage('Rating is required')
      .isFloat({ min: 0, max: 10 })
      .withMessage('Rating must be between 0 and 10'),
    body('director').trim().notEmpty().withMessage('Director is required'),
  ],
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      const movies = await Movie.find().sort({ createdAt: -1 });
      return res.render('movies/index', {
        movies,
        errors: errors.array(),
        old: req.body,
      });
    }
    try {
      await Movie.create({
        name: req.body.name,
        description: req.body.description,
        year: parseInt(req.body.year),
        genres: req.body.genres,
        rating: parseFloat(req.body.rating),
        director: req.body.director,
        addedBy: req.session.userId,
      });
      res.redirect('/movies');
    } catch (err) {
      console.error(err);
      res.redirect('/movies');
    }
  }
);

// Task 6 - GET /movies/:id - display movie details
router.get('/:id', async (req, res) => {
  try {
    const movie = await Movie.findById(req.params.id).populate('addedBy', 'username');
    if (!movie) return res.redirect('/movies');
    res.render('movies/show', { movie });
  } catch (err) {
    console.error(err);
    res.redirect('/movies');
  }
});

// Task 7 - GET /movies/:id/edit - show edit form
router.get('/:id/edit', validateLogin, checkOwner, (req, res) => {
  res.render('movies/edit', { movie: res.locals.movie, errors: [] });
});

// Task 7 - PUT /movies/:id - update movie with validation
router.put(
  '/:id',
  validateLogin,
  checkOwner,
  [
    body('name').trim().notEmpty().withMessage('Movie name is required'),
    body('description').trim().notEmpty().withMessage('Description is required'),
    body('year')
      .notEmpty().withMessage('Year is required')
      .isInt({ min: 1888, max: new Date().getFullYear() })
      .withMessage('Please enter a valid year'),
    body('genres').trim().notEmpty().withMessage('Genre is required'),
    body('rating')
      .notEmpty().withMessage('Rating is required')
      .isFloat({ min: 0, max: 10 })
      .withMessage('Rating must be between 0 and 10'),
    body('director').trim().notEmpty().withMessage('Director is required'),
  ],
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.render('movies/edit', {
        movie: { _id: req.params.id, ...req.body },
        errors: errors.array(),
      });
    }
    try {
      await Movie.findByIdAndUpdate(req.params.id, {
        name: req.body.name,
        description: req.body.description,
        year: parseInt(req.body.year),
        genres: req.body.genres,
        rating: parseFloat(req.body.rating),
        director: req.body.director,
      });
      res.redirect('/movies/' + req.params.id);
    } catch (err) {
      console.error(err);
      res.redirect('/movies');
    }
  }
);

// DELETE /movies/:id - delete movie (task 12 - owner only)
router.delete('/:id', validateLogin, checkOwner, async (req, res) => {
  try {
    await Movie.findByIdAndDelete(req.params.id);
    res.redirect('/movies');
  } catch (err) {
    console.error(err);
    res.redirect('/movies');
  }
});

module.exports = router;
