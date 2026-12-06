import mongoose from 'mongoose';

const savedJobSchema = new mongoose.Schema(
  {
    candidateId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    jobId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Job',
      required: true,
    },
    createdAt: {
      type: Date,
      default: Date.now,
    },
  },
  {
    timestamps: false,
  }
);

savedJobSchema.index({ candidateId: 1, jobId: 1 }, { unique: true });
savedJobSchema.index({ candidateId: 1, createdAt: -1 });

const SavedJob = mongoose.model('SavedJob', savedJobSchema);
export default SavedJob;
