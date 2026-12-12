import express from 'express';
import { ReservationController } from '../controllers/reservation.controller.js';

const reservationRouter = express.Router();

reservationRouter.route('/').post((req, res) => {
    new ReservationController().addReservation(req, res);
}).get((req, res) => {
    new ReservationController().getAllReservations(req, res);
});

reservationRouter.route('/:id/cancel').patch((req, res) => {
    new ReservationController().cancelReservation(req, res);
});

export default reservationRouter;