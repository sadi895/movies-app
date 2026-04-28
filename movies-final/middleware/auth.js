const Movie = require('../models/Movie');

// Task 11 - restrict add movie to logged in users
function validateLogin(req, res, next) {
  if (!req.session.userId) {
    return res.redirect('/auth/login');
  }
  next();
}

// Task 12 - restrict edit/delete to the user who added the movie
async function checkOwner(req, res, next) {
  try {
    const movie = await Movie.findById(req.params.id);
    if (!movie) {
      return res.redirect('/movies');
    }
    if (movie.addedBy.toString() !== req.session.userId) {
      return res.redirect('/movies');
    }
    res.locals.movie = movie;
    next();
  } catch (err) {
    console.error(err);
    res.redirect('/movies');
  }
}

module.exports = { validateLogin, checkOwner };
