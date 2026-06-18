const express = require('express');
const router = express.Router();
const staffController = require('../controllers/staffController');
const authMiddleware = require('../middlewares/authMiddleware');
const { permissionMiddleware, allowedFuncoes } = require('../middlewares/permissionMiddleware');

// All staff routes require authentication
router.use(authMiddleware);

router.get('/', staffController.getStaff);
router.get('/:id', staffController.getStaffById);

// Write operations require Master Data permission
router.post('/', permissionMiddleware([], allowedFuncoes.manageMasterData), staffController.createStaff);
router.put('/:id', permissionMiddleware([], allowedFuncoes.manageMasterData), staffController.updateStaff);
router.delete('/:id', permissionMiddleware([], allowedFuncoes.manageMasterData), staffController.deleteStaff);

module.exports = router;
