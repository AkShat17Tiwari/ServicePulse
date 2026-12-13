const mongoose = require('mongoose');

const INCIDENT_SEVERITIES = ['P1', 'P2', 'P3'];
const INCIDENT_STATUSES = ['Open', 'Investigating', 'Resolved'];

const incidentSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Incident title is required'],
      trim: true,
      minlength: [3, 'Incident title must be at least 3 characters'],
      maxlength: [140, 'Incident title must be at most 140 characters'],
    },
    description: {
      type: String,
      required: [true, 'Incident description is required'],
      trim: true,
      minlength: [5, 'Description must be at least 5 characters'],
      maxlength: [2000, 'Description must be at most 2000 characters'],
    },
    serviceId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Service',
      required: [true, 'Linked service is required'],
    },
    severity: {
      type: String,
      enum: {
        values: INCIDENT_SEVERITIES,
        message: 'Severity must be P1, P2, or P3',
      },
      default: 'P2',
    },
    status: {
      type: String,
      enum: {
        values: INCIDENT_STATUSES,
        message: 'Status must be Open, Investigating, or Resolved',
      },
      default: 'Open',
    },
    resolutionNote: {
      type: String,
      default: '',
      trim: true,
      maxlength: [1000, 'Resolution note must be at most 1000 characters'],
    },
    resolvedAt: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
  }
);

incidentSchema.index({ status: 1, severity: 1, createdAt: -1 });
incidentSchema.index({ status: 1, severity: 1 });
incidentSchema.index({ serviceId: 1, status: 1 });

const Incident = mongoose.model('Incident', incidentSchema);

module.exports = Incident;
module.exports.INCIDENT_SEVERITIES = INCIDENT_SEVERITIES;
module.exports.INCIDENT_STATUSES = INCIDENT_STATUSES;
