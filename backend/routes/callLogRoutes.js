const express = require('express');
const router = express.Router();
const callLogController = require('../controllers/callLogController');

router.get('/', callLogController.getAllCallLogs);
router.get('/:id/transcript', callLogController.getCallLogDetails);
router.post('/trigger', callLogController.triggerCall);

module.exports = router;
