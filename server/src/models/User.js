import mongoose from 'mongoose';

const linksSchema = new mongoose.Schema(
  {
    github: { type: String, trim: true },
    linkedin: { type: String, trim: true },
    portfolio: { type: String, trim: true },
  },
  { _id: false }
);

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Please add a name'],
      trim: true,
    },
    email: {
      type: String,
      required: [true, 'Please add an email'],
      unique: true,
      lowercase: true,
      trim: true,
      match: [
        /^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/,
        'Please add a valid email',
      ],
    },
    passwordHash: {
      type: String,
      required: [true, 'Please add a password'],
      minlength: 6,
    },
    role: {
      type: String,
      enum: ['student', 'admin'],
      default: 'student',
    },
    collegeId: {
      type: String,
      trim: true,
      unique: true,
      sparse: true,
    },
    department: {
      type: String,
      trim: true,
    },
    cgpa: {
      type: Number,
      min: 0,
      max: 10,
    },
    graduationYear: {
      type: Number,
    },
    skills: [{ type: String, trim: true }],
    resumeUrl: {
      type: String,
      trim: true,
    },
    links: linksSchema,
    savedJobs: [{ type: mongoose.Schema.ObjectId, ref: 'Job' }],
  },
  { timestamps: true }
);

const User = mongoose.model('User', userSchema);

export default User;
