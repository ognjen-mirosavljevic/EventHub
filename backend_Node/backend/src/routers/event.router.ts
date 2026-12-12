import express from 'express';
import { EventController } from '../controllers/event.controller.js';

const eventRouter = express.Router();

eventRouter.route('/').post((req, res) => {
    new EventController().addEvent(req, res);
}).get((req, res) => {
    new EventController().getAllEvents(req, res);
});

eventRouter.route('/:id').get((req, res) => {
    new EventController().getEventById(req, res);
}).put((req, res) => {
    new EventController().updateEvent(req, res);
}).delete((req, res) => {
    new EventController().deleteEvent(req, res);
});

eventRouter.route('/:id/status').patch((req, res) => {
    new EventController().changeStatus(req, res);
});

eventRouter.route('/:id/availability').get((req, res) => {
    new EventController().getAvailableSeats(req, res);
});
export default eventRouter;