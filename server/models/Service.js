const mongoose = require('mongoose');

const SERVICE_STATUSES = ['Operational', 'Degraded', 'Down'];

const serviceSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Service name is required'],
      unique: true,
      trim: true,
      minlength: [2, 'Service name must be at least 2 characters'],
      maxlength: [80, 'Service name must be at most 80 characters'],
    },
    url: {
      type: String,
      required: [true, 'Service URL is required'],
      trim: true,
    },
    owner: {
      type: String,
      required: [true, 'Service owner is required'],
      trim: true,
      minlength: [2, 'Owner must be at least 2 characters'],
      maxlength: [80, 'Owner must be at most 80 characters'],
    },
    status: {
      type: String,
      enum: {
        values: SERVICE_STATUSES,
        message: 'Status must be Operational, Degraded, or Down',
      },
      default: 'Operational',
    },
  },
  {
    timestamps: true,
  }
);

const Service = mongoose.model('Service', serviceSchema);

module.exports = Service;
module.exports.SERVICE_STATUSES = SERVICE_STATUSES;
