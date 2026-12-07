const express = require('express');
const {
  registrasi,
  login,
  lupaKataSandi,
  validasiTokenReset,
  resetKataSandi,
} = require('../controllers/authController');

const router = express.Router();

router.post('/register', registrasi);
router.post('/login', login);

// UC-04: Reset Kata Sandi (publik, tanpa token login)
router.post('/lupa-kata-sandi', lupaKataSandi);
router.post('/validasi-token-reset', validasiTokenReset);
router.post('/reset-kata-sandi', resetKataSandi);

module.exports = router;