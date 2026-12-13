const Service = require('../models/Service');
const Incident = require('../models/Incident');
const { AppError, asyncHandler } = require('../middleware/errorHandler');

/**
 * GET /api/services
 * List all monitored cloud services sorted newest first.
 */
const getServices = asyncHandler(async (req, res) => {
  const [services, openCounts] = await Promise.all([
    Service.find().sort({ createdAt: -1 }).lean(),
    Incident.aggregate([
      { $match: { status: { $ne: 'Resolved' } } },
      { $group: { _id: '$serviceId', count: { $sum: 1 } } },
    ]),
  ]);

  const countMap = new Map(
    openCounts.map((entry) => [String(entry._id), entry.count])
  );

  const enrichedServices = services.map((service) => ({
    ...service,
    openIncidentCount: countMap.get(String(service._id)) || 0,
  }));

  res.status(200).json({
    success: true,
    count: enrichedServices.length,
    data: enrichedServices,
  });
});

/**
 * POST /api/services
 * Create a new cloud service.
 */
const createService = asyncHandler(async (req, res) => {
  const { name, url, owner, status } = req.body;

  const service = await Service.create({
    name,
    url,
    owner,
    ...(status ? { status } : {}),
  });

  res.status(201).json({
    success: true,
    data: service,
  });
});

/**
 * PATCH /api/services/:id/status
 * Update a service's operational status.
 */
const updateServiceStatus = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const { status } = req.body;

  const service = await Service.findByIdAndUpdate(
    id,
    { status },
    { new: true, runValidators: true }
  );

  if (!service) {
    throw new AppError('Service not found', 404);
  }

  res.status(200).json({
    success: true,
    data: service,
  });
});

/**
 * DELETE /api/services/:id
 * Delete a service and cascade-delete all linked incidents to prevent orphans.
 */
const deleteService = asyncHandler(async (req, res) => {
  const { id } = req.params;

  const service = await Service.findById(id);
  if (!service) {
    throw new AppError('Service not found', 404);
  }

  const deletedIncidents = await Incident.deleteMany({ serviceId: service._id });
  await service.deleteOne();

  res.status(200).json({
    success: true,
    message: 'Service and linked incidents deleted',
    data: {
      serviceId: id,
      deletedIncidentsCount: deletedIncidents.deletedCount,
    },
  });
});

module.exports = {
  getServices,
  createService,
  updateServiceStatus,
  deleteService,
};
