const express = require('express');
const router = express.Router();
const guestController = require('../controllers/guestController');
const authMiddleware = require('../middlewares/authMiddleware');
const { permissionMiddleware, allowedFuncoes } = require('../middlewares/permissionMiddleware');

router.use(authMiddleware);

// Guest Check-in status toggle (Allowed for Super Admin, Cerimonialista, Mestre de Cerimônia, Recepcionista, Portaria)
router.patch('/:id/checkin', permissionMiddleware([], allowedFuncoes.manageGuests), guestController.checkInGuest);

// Guest actions outside event scope
router.put('/:id', permissionMiddleware([], allowedFuncoes.manageGuests), guestController.updateGuest);
router.delete('/:id', permissionMiddleware([], allowedFuncoes.manageMasterData), guestController.deleteGuest);

module.exports = router;
