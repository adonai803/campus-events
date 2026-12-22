const { Router } = require('express');
const auth = require('../controllers/authController');
const events = require('../controllers/eventController');
const { authenticate, requireRole } = require('../middleware/auth');

const router = Router();
const student = [authenticate, requireRole('student')];
const organizer = [authenticate, requireRole('organizer')];

router.post('/auth/register', auth.register);
router.post('/auth/login', auth.login);

router.get('/events', events.list);
router.get('/events/:id', events.get);
router.post('/events', organizer, events.create);
router.patch('/events/:id', organizer, events.update);
router.delete('/events/:id', organizer, events.remove);

router.post('/events/:id/registrations', student, events.register);
router.delete('/events/:id/registrations/me', student, events.cancel);
router.get('/events/:id/registrations', organizer, events.attendees);
router.get('/me/registrations', student, events.mine);

module.exports = router;
