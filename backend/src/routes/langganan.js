const express = require('express');
const verifikasiToken = require('../middleware/auth');
const { lihatStatusKuota } = require('../controllers/langgananController');

const router = express.Router();
router.use(verifikasiToken);

router.get('/kuota', lihatStatusKuota);

module.exports = router;
