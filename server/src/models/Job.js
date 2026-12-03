import mongoose from 'mongoose';

const stipendSchema = new mongoose.Schema(
  {
    amount: { type: Number, required: true },
    currency: { type: String, default: 'INR', trim: true },
    period: { type: String, default: 'per month', trim: true },
  },
  { _id: false }
);

const jobSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Please add a job title'],
      trim: true,
    },
    companyName: {
      type: String,
      required: [true, 'Please add company name'],
      trim: true,
    },
    companyLogo: {
      type: String,
      trim: true,
    },
    postedBy: {
      type: mongoose.Schema.ObjectId,
      ref: 'User',
      required: true,
    },
    type: {
      type: String,
      enum: ['Internship', 'Full-time'],
      required: [true, 'Please specify job type'],
    },
    category: {
      type: String,
      required: [true, 'Please add a category'],
      trim: true,
    },
    workplaceType: {
      type: String,
      enum: ['Remote', 'On-site', 'Hybrid'],
      default: 'Remote',
    },
    location: {
      type: String,
      trim: true,
    },
    duration: {
      type: String,
      trim: true,
    },
    stipend: stipendSchema,
    minCgpa: {
      type: Number,
      min: 0,
      max: 10,
    },
    requiredSkills: [{ type: String, trim: true }],
    openings: {
      type: Number,
      default: 1,
      min: 1,
    },
    deadline: {
      type: Date,
    },
    status: {
      type: String,
      enum: ['Active', 'Closed', 'Draft'],
      default: 'Active',
    },
    description: {
      type: String,
      trim: true,
    },
    applicantCount: {
      type: Number,
      default: 0,
    },
  },
  { timestamps: true }
);

jobSchema.index({ title: 'text', companyName: 'text', category: 'text' });
jobSchema.index({ status: 1, type: 1, category: 1 });
jobSchema.index({ postedBy: 1 });

const Job = mongoose.model('Job', jobSchema);

export default Job;
