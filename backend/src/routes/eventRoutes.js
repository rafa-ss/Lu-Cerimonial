const express = require('express');
const router = express.Router();
const eventController = require('../controllers/eventController');
const guestController = require('../controllers/guestController');
const authMiddleware = require('../middlewares/authMiddleware');
const { permissionMiddleware, allowedFuncoes } = require('../middlewares/permissionMiddleware');

// All event routes require authentication
router.use(authMiddleware);

// Dashboard data (READ operation - open to everyone)
router.get('/dashboard', eventController.getDashboardData);

// Basic Event CRUD (Read routes are open, Write routes require permissions)
router.get('/', eventController.getEvents);
router.post('/', permissionMiddleware([], allowedFuncoes.manageMasterData), eventController.createEvent);
router.get('/:id', eventController.getEventById);
router.put('/:id', permissionMiddleware([], allowedFuncoes.manageMasterData), eventController.updateEvent);
router.delete('/:id', permissionMiddleware([], ['Administrador']), eventController.deleteEvent); // Only Super Admin/Administrador can delete events

// Guests sub-routes (Read is open, Write requires Guest Manager permissions)
router.get('/:id/guests', guestController.getGuestsByEvent);
router.post('/:id/guests', permissionMiddleware([], allowedFuncoes.manageGuests), guestController.createGuest);
router.post('/:id/guests/import', permissionMiddleware([], allowedFuncoes.manageMasterData), guestController.importGuests); // Only admin/cerimonialista can import

// Suppliers association sub-routes (Read is open, Write requires Master/Relation managers)
router.get('/:id/suppliers', eventController.getEventSuppliers);
router.post('/:id/suppliers', permissionMiddleware([], allowedFuncoes.manageMasterData), eventController.addEventSupplier);
router.delete('/:id/suppliers/:supplierId', permissionMiddleware([], allowedFuncoes.manageMasterData), eventController.removeEventSupplier);

// Staff association sub-routes (Read is open, Write requires Master/Relation managers)
router.get('/:id/staff', eventController.getEventStaff);
router.post('/:id/staff', permissionMiddleware([], allowedFuncoes.manageMasterData), eventController.addEventStaff);
router.delete('/:id/staff/:staffId', permissionMiddleware([], allowedFuncoes.manageMasterData), eventController.removeEventStaff);

module.exports = router;
