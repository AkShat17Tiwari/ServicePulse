const express = require('express');
const { body, param, query } = require('express-validator');
const {
  getIncidents,
  createIncident,
  updateIncident,
  getIncidentStats,
} = require('../controllers/incidentController');
const { INCIDENT_SEVERITIES, INCIDENT_STATUSES } = require('../models/Incident');
const validateRequest = require('../middleware/validateRequest');

const router = express.Router();

const listIncidentRules = [
  query('status')
    .optional({ values: 'falsy' })
    .isIn(INCIDENT_STATUSES)
    .withMessage(`Status filter must be one of: ${INCIDENT_STATUSES.join(', ')}`),
  query('severity')
    .optional({ values: 'falsy' })
    .isIn(INCIDENT_SEVERITIES)
    .withMessage(`Severity filter must be one of: ${INCIDENT_SEVERITIES.join(', ')}`),
];

const createIncidentRules = [
  body('title')
    .trim()
    .notEmpty()
    .withMessage('Incident title is required')
    .isLength({ min: 3, max: 140 })
    .withMessage('Title must be between 3 and 140 characters'),
  body('description')
    .trim()
    .notEmpty()
    .withMessage('Incident description is required')
    .isLength({ min: 5, max: 2000 })
    .withMessage('Description must be between 5 and 2000 characters'),
  body('serviceId')
    .notEmpty()
    .withMessage('Linked service ID is required')
    .isMongoId()
    .withMessage('Invalid serviceId format'),
  body('severity')
    .optional()
    .isIn(INCIDENT_SEVERITIES)
    .withMessage(`Severity must be one of: ${INCIDENT_SEVERITIES.join(', ')}`),
];

const updateIncidentRules = [
  param('id').isMongoId().withMessage('Invalid incident ID'),
  body('status')
    .optional()
    .isIn(INCIDENT_STATUSES)
    .withMessage(`Status must be one of: ${INCIDENT_STATUSES.join(', ')}`),
  body('resolutionNote')
    .optional()
    .isString()
    .withMessage('Resolution note must be a string')
    .trim()
    .isLength({ max: 1000 })
    .withMessage('Resolution note must be at most 1000 characters'),
  body().custom((value) => {
    if (value.status === undefined && value.resolutionNote === undefined) {
      throw new Error('Provide at least status or resolutionNote to update');
    }
    return true;
  }),
];

router.get('/stats', getIncidentStats);
router.get('/', listIncidentRules, validateRequest, getIncidents);
router.post('/', createIncidentRules, validateRequest, createIncident);
router.patch('/:id', updateIncidentRules, validateRequest, updateIncident);

module.exports = router;
