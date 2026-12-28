const mongoose = require('mongoose');

const lessonSchema = new mongoose.Schema({
  title: { type: String, required: true },
  description: String,
  contentType: { type: String, enum: ['video', 'text', 'quiz', 'assignment'], default: 'video' },
  contentUrl: String,
  durationMinutes: Number,
  order: { type: Number, default: 0 }
});

const courseSchema = new mongoose.Schema({
  title: {
    type: String,
    required: [true, 'Course title is required'],
    trim: true
  },
  description: {
    type: String,
    required: true
  },
  category: {
    type: String,
    enum: ['tech', 'science', 'business', 'language', 'math', 'history', 'other'],
    default: 'other'
  },
  level: {
    type: String,
    enum: ['Beginner', 'Intermediate', 'Advanced'],
    default: 'Beginner'
  },
  instructor: {
    type: String,
    default: 'EduHub Team'
  },
  thumbnail: String,
  durationWeeks: Number,
  lessons: [lessonSchema],
  isPublished: {
    type: Boolean,
    default: false
  },
  enrolledCount: {
    type: Number,
    default: 0
  },
  rating: {
    type: Number,
    default: 0,
    min: 0,
    max: 5
  }
}, {
  timestamps: true
});

module.exports = mongoose.model('Course', courseSchema);
