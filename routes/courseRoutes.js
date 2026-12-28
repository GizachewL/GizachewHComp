const express = require('express');
const router = express.Router();
const {
  getCourses,
  getCourse,
  createCourse,
  updateCourse,
  deleteCourse,
  enrollCourse,
  getMyEnrollments,
  updateProgress
} = require('../controllers/courseController');
const { protect, authorize } = require('../middleware/auth');

// Public routes
router.get('/', getCourses);

// Protected specific routes (must come before /:id)
router.get('/my/enrollments', protect, getMyEnrollments);
router.put('/enrollments/:id/progress', protect, updateProgress);

// Public single course
router.get('/:id', getCourse);

// Protected actions
router.post('/:id/enroll', protect, enrollCourse);

// Instructor / Admin only
router.post('/', protect, authorize('instructor', 'admin'), createCourse);
router.put('/:id', protect, authorize('instructor', 'admin'), updateCourse);
router.delete('/:id', protect, authorize('instructor', 'admin'), deleteCourse);

module.exports = router;
