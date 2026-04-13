const express = require('express');
const { savePassword, getPasswords, deletePassword } = require('../controllers/passwordController');
const authMiddleware = require('../middleware/authMiddleware');  

const router = express.Router();

router.use(authMiddleware); 

router.post('/', savePassword);
router.get('/', getPasswords);
router.delete('/:id', deletePassword);

module.exports = router;