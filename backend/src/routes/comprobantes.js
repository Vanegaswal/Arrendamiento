const router = require('express').Router();
const ctrl = require('../controllers/comprobantesController');

router.get('/', ctrl.getAll);
router.get('/inquilino/:inquilinoId', ctrl.getByInquilino);
router.get('/:id', ctrl.getById);
router.post('/', ctrl.create);
router.post('/:id/enviar', ctrl.enviarCorreo);
router.delete('/:id', ctrl.remove);

module.exports = router;
