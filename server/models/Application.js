import mongoose from 'mongoose';

export const APPLICATION_STATUSES = [
  'Applied',
  'Under Review',
  'Shortlisted',
  'Interview Scheduled',
  'Rejected',
  'Hired',
];

const statusHistorySchema = new mongoose.Schema(
  {
    previousStatus: {
      type: String,
      enum: [...APPLICATION_STATUSES, null],
      default: null,
    },
    newStatus: {
      type: String,
      enum: APPLICATION_STATUSES,
      required: true,
    },
    updatedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    updatedByRole: {
      type: String,
      enum: ['Candidate', 'Recruiter', 'Admin'],
      required: true,
    },
    note: {
      type: String,
      trim: true,
      maxlength: 500,
      default: '',
    },
    timestamp: {
      type: Date,
      default: Date.now,
    },
  },
  { _id: true }
);

const interviewDetailsSchema = new mongoose.Schema(
  {
    date: { type: String, trim: true },
    time: { type: String, trim: true },
    mode: { type: String, enum: ['Online', 'Offline'] },
    meetingLinkOrLocation: { type: String, trim: true, maxlength: 300 },
    instructions: { type: String, trim: true, maxlength: 1000, default: '' },
    scheduledAt: { type: Date },
    scheduledBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  },
  { _id: false }
);

const applicationSchema = new mongoose.Schema(
  {
    jobId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Job',
      required: true,
    },
    candidateId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    resumeSnapshot: {
      path: { type: String, required: true },
      originalName: { type: String, default: 'resume.pdf' },
    },
    coverLetter: {
      type: String,
      trim: true,
      maxlength: [2500, 'Cover note cannot exceed 2500 characters'],
      default: '',
    },
    status: {
      type: String,
      enum: APPLICATION_STATUSES,
      default: 'Applied',
    },
    recruiterNotes: {
      type: String,
      trim: true,
      maxlength: 2000,
      default: '',
    },
    statusHistory: {
      type: [statusHistorySchema],
      default: [],
    },
    interviewDetails: {
      type: interviewDetailsSchema,
      default: null,
    },
    appliedAt: {
      type: Date,
      default: Date.now,
    },
  },
  {
    timestamps: true,
  }
);

// Prevent duplicate applications at the database level
applicationSchema.index({ jobId: 1, candidateId: 1 }, { unique: true });
applicationSchema.index({ candidateId: 1, appliedAt: -1 });
applicationSchema.index({ jobId: 1, status: 1, appliedAt: -1 });

const Application = mongoose.model('Application', applicationSchema);
export default Application;
