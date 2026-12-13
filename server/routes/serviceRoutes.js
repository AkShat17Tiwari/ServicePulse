const express = require('express');
const { body, param } = require('express-validator');
const {
  getServices,
  createService,
  updateServiceStatus,
  deleteService,
} = require('../controllers/serviceController');
const { SERVICE_STATUSES } = require('../models/Service');
const validateRequest = require('../middleware/validateRequest');

const router = express.Router();

const createServiceRules = [
  body('name')
    .trim()
    .notEmpty()
    .withMessage('Service name is required')
    .isLength({ min: 2, max: 80 })
    .withMessage('Service name must be between 2 and 80 characters'),
  body('url')
    .trim()
    .notEmpty()
    .withMessage('Service URL is required')
    .isURL({ protocols: ['http', 'https'], require_protocol: true })
    .withMessage('Service URL must be a valid http or https URL'),
  body('owner')
    .trim()
    .notEmpty()
    .withMessage('Service owner is required')
    .isLength({ min: 2, max: 80 })
    .withMessage('Owner must be between 2 and 80 characters'),
  body('status')
    .optional()
    .isIn(SERVICE_STATUSES)
    .withMessage(`Status must be one of: ${SERVICE_STATUSES.join(', ')}`),
];

const updateStatusRules = [
  param('id').isMongoId().withMessage('Invalid service ID'),
  body('status')
    .notEmpty()
    .withMessage('Status is required')
    .isIn(SERVICE_STATUSES)
    .withMessage(`Status must be one of: ${SERVICE_STATUSES.join(', ')}`),
];

const deleteServiceRules = [
  param('id').isMongoId().withMessage('Invalid service ID'),
];

router.get('/', getServices);
router.post('/', createServiceRules, validateRequest, createService);
router.patch('/:id/status', updateStatusRules, validateRequest, updateServiceStatus);
router.delete('/:id', deleteServiceRules, validateRequest, deleteService);

module.exports = router;
