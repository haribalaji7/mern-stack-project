import mongoose from 'mongoose';

const timelineItemSchema = new mongoose.Schema(
  {
    status: {
      type: String,
      enum: [
        'Submitted',
        'Under Review',
        'Shortlisted',
        'Interview',
        'Accepted',
        'Rejected',
      ],
      default: 'Submitted',
    },
    timestamp: { type: Date, default: Date.now },
    notes: { type: String, trim: true },
  },
  { _id: false }
);

const applicationSchema = new mongoose.Schema(
  {
    jobId: {
      type: mongoose.Schema.ObjectId,
      ref: 'Job',
      required: [true, 'Job is required'],
    },
    studentId: {
      type: mongoose.Schema.ObjectId,
      ref: 'User',
      required: [true, 'Student is required'],
    },
    resumeUrl: {
      type: String,
      required: [true, 'Resume URL is required'],
      trim: true,
    },
    coverNote: {
      type: String,
      trim: true,
      maxlength: 1000,
    },
    status: {
      type: String,
      enum: [
        'Submitted',
        'Under Review',
        'Shortlisted',
        'Interview',
        'Accepted',
        'Rejected',
      ],
      default: 'Submitted',
    },
    timeline: [timelineItemSchema],
    adminFeedback: {
      type: String,
      trim: true,
      maxlength: 500,
    },
  },
  { timestamps: true }
);

applicationSchema.index({ jobId: 1, studentId: 1 }, { unique: true });
applicationSchema.index({ studentId: 1 });
applicationSchema.index({ jobId: 1 });
applicationSchema.index({ status: 1 });

const Application = mongoose.model('Application', applicationSchema);

export default Application;
