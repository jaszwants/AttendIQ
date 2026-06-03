const express = require('express');
const router = express.Router();
const attendanceController = require('../controllers/attendanceController');

router.get('/', attendanceController.getAttendanceByDate);
router.post('/', attendanceController.saveAttendance);

module.exports = router;
