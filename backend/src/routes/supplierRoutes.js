const express = require('express');
const router = express.Router();
const supplierController = require('../controllers/supplierController');
const authMiddleware = require('../middlewares/authMiddleware');
const { permissionMiddleware, allowedFuncoes } = require('../middlewares/permissionMiddleware');

// All supplier routes require authentication
router.use(authMiddleware);

router.get('/', supplierController.getSuppliers);
router.get('/:id', supplierController.getSupplierById);

// Write operations require Master Data permission
router.post('/', permissionMiddleware([], allowedFuncoes.manageMasterData), supplierController.createSupplier);
router.put('/:id', permissionMiddleware([], allowedFuncoes.manageMasterData), supplierController.updateSupplier);
router.delete('/:id', permissionMiddleware([], allowedFuncoes.manageMasterData), supplierController.deleteSupplier);

module.exports = router;
