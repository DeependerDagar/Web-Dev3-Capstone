import mongoose from 'mongoose';

const jobSchema = new mongoose.Schema(
  {
    companyId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Company',
      required: true,
    },
    recruiterId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    title: {
      type: String,
      required: [true, 'Job title is required'],
      trim: true,
      minlength: [3, 'Job title must be at least 3 characters'],
      maxlength: [120, 'Job title cannot exceed 120 characters'],
    },
    category: {
      type: String,
      required: [true, 'Job category is required'],
      trim: true,
      maxlength: 80,
      default: 'Software Development',
    },
    description: {
      type: String,
      required: [true, 'Job description is required'],
      trim: true,
      maxlength: [5000, 'Description cannot exceed 5000 characters'],
    },
    responsibilities: {
      type: [String],
      default: [],
    },
    requirements: {
      type: [String],
      default: [],
    },
    educationRequirement: {
      type: String,
      trim: true,
      maxlength: 200,
      default: 'B.Tech / B.E / MCA / Any Graduate',
    },
    skills: {
      type: [String],
      required: [true, 'At least one required skill is needed'],
      validate: {
        validator: (arr) => Array.isArray(arr) && arr.length > 0,
        message: 'Provide at least one required skill',
      },
    },
    location: {
      type: String,
      required: [true, 'Location is required'],
      trim: true,
      maxlength: 120,
    },
    salaryOrStipend: {
      min: { type: Number, min: 0, default: 0 },
      max: { type: Number, min: 0, default: 0 },
      currency: { type: String, default: 'INR', maxlength: 10 },
      period: { type: String, enum: ['month', 'year'], default: 'year' },
      displayText: { type: String, trim: true, maxlength: 80, default: '' },
    },
    jobType: {
      type: String,
      enum: ['Internship', 'Full-time', 'Part-time'],
      required: true,
    },
    workMode: {
      type: String,
      enum: ['Remote', 'Hybrid', 'On-site'],
      required: true,
    },
    experienceLevel: {
      type: String,
      enum: ['No Experience Required', 'Fresher', 'Entry Level', 'Mid Level', 'Senior'],
      default: 'Fresher',
    },
    fresherFriendly: {
      type: Boolean,
      default: false,
    },
    deadline: {
      type: Date,
      required: [true, 'Application deadline is required'],
    },
    status: {
      type: String,
      enum: ['Draft', 'Published', 'Closed'],
      default: 'Draft',
    },
  },
  {
    timestamps: true,
  }
);

jobSchema.index({ status: 1, jobType: 1, workMode: 1, fresherFriendly: 1, createdAt: -1 });
jobSchema.index({ companyId: 1, status: 1 });
jobSchema.index({ recruiterId: 1, createdAt: -1 });
jobSchema.index({ skills: 1 });
jobSchema.index({ title: 'text', description: 'text', location: 'text', category: 'text' });

const Job = mongoose.model('Job', jobSchema);
export default Job;
