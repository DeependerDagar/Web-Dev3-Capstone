import mongoose from 'mongoose';

const educationSchema = new mongoose.Schema(
  {
    institution: { type: String, required: true, trim: true, maxlength: 120 },
    degree: { type: String, required: true, trim: true, maxlength: 100 },
    fieldOfStudy: { type: String, trim: true, maxlength: 100 },
    startYear: { type: Number, min: 1970, max: 2035 },
    endYear: { type: Number, min: 1970, max: 2040 },
    grade: { type: String, trim: true, maxlength: 40 },
    current: { type: Boolean, default: false },
  },
  { _id: true }
);

const experienceSchema = new mongoose.Schema(
  {
    company: { type: String, required: true, trim: true, maxlength: 120 },
    role: { type: String, required: true, trim: true, maxlength: 100 },
    startDate: { type: String, trim: true, maxlength: 30 },
    endDate: { type: String, trim: true, maxlength: 30 },
    current: { type: Boolean, default: false },
    description: { type: String, trim: true, maxlength: 1000 },
  },
  { _id: true }
);

const candidateProfileSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      unique: true,
    },
    headline: {
      type: String,
      trim: true,
      maxlength: [140, 'Headline cannot exceed 140 characters'],
      default: '',
    },
    personalDetails: {
      phone: { type: String, trim: true, maxlength: 25, default: '' },
      city: { type: String, trim: true, maxlength: 80, default: '' },
      state: { type: String, trim: true, maxlength: 80, default: '' },
      bio: { type: String, trim: true, maxlength: 1200, default: '' },
      graduationYear: { type: Number, min: 1990, max: 2035 },
    },
    education: {
      type: [educationSchema],
      default: [],
    },
    skills: {
      type: [String],
      default: [],
    },
    experience: {
      type: [experienceSchema],
      default: [],
    },
    resumePath: {
      type: String,
      default: '',
    },
    resumeOriginalName: {
      type: String,
      default: '',
    },
    resumeUpdatedAt: {
      type: Date,
      default: null,
    },
    portfolioUrl: { type: String, trim: true, maxlength: 300, default: '' },
    githubUrl: { type: String, trim: true, maxlength: 300, default: '' },
    linkedinUrl: { type: String, trim: true, maxlength: 300, default: '' },
  },
  {
    timestamps: true,
  }
);

candidateProfileSchema.index({ skills: 1 });

const CandidateProfile = mongoose.model('CandidateProfile', candidateProfileSchema);
export default CandidateProfile;
