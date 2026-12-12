import express from 'express';
import mongoose from 'mongoose';
import ReservationModel from '../models/reservation.js';
import UserModel from '../models/user.js';
import EventModel from '../models/event.js';

export class ReservationController {
    addReservation = async (req: express.Request, res: express.Response) => {
        try {
            const {userId, eventId, quantity} = req.body ?? {};

            if (!mongoose.isObjectIdOrHexString(userId)) {
                return res.status(400).json({
                    message : 'Invalid user Id'
                });
            }

            if (!mongoose.isObjectIdOrHexString(eventId)) {
                return res.status(400).json({
                    message : 'Invalid event Id'
                });
            }

            if (typeof quantity !== 'number' ||
                !Number.isInteger(quantity) || quantity < 1
            ) {
                return res.status(400).json({
                    message : 'Invalid quantity'
                });
            }

            const user = await UserModel.findById(userId);

            if (!user) {
                return res.status(404).json({
                    message : 'User not found'
                });
            }

            if (user.role !== 'visitor' || user.blocked) {
                return res.status(403).json({
                    message: 'User cannot make reservations'
                });
            }

            const event = await EventModel.findById(eventId);

            if (!event) {
                return res.status(404).json({
                    message : 'Event not found'
                });
            }

            if (event.status !== 'approved') {
                return res.status(409).json({
                    message: 'Event is not approved'
                });
            }

            if (event.date <= new Date()) {
                return res.status(409).json({
                    message: 'Event has already started'
                });
            }

            const reservations = await ReservationModel.find({
                eventId : eventId,
                status : 'active'
            });

            const reservedSeats = reservations.reduce(
                (sum, reservation) => sum + reservation.quantity, 0
            )

            const availableSeats = event.capacity - reservedSeats;
            if (quantity > availableSeats) {
                return res.status(409).json({
                    message : 'Not enough available seats',
                    availableSeats
                });
            }

            const reservation = new ReservationModel({
                userId,
                eventId,
                quantity,
                totalPrice : event.price * quantity
            });

            await reservation.save();

            return res.status(201).json(reservation);
        } catch (error) {
            if (error instanceof mongoose.Error.ValidationError) {
                return res.status(400).json({
                    message : error.message
                });
            }

            return res.status(500).json({
                message : 'Internal server error'
            });
        }
    }

    getAllReservations = async (req: express.Request, res: express.Response) => {
        try {
            const {
                userId,
                eventId,
                status,
                organizerId
            } = req.query;

            const filter : Record<string, any> = {};

            if (userId !== undefined) {
                if (!mongoose.isObjectIdOrHexString(userId)) {
                    return res.status(400).json({
                        message : 'Invalid user Id'
                    });
                }
                filter.userId = userId;
            }

            if (eventId !== undefined) {
                if (!mongoose.isObjectIdOrHexString(eventId)) {
                    return res.status(400).json({
                        message : 'Invalid event Id'
                    });
                }
                filter.eventId = eventId;
            }

            if (organizerId !== undefined) {
                if (typeof organizerId !== 'string' || !mongoose.isObjectIdOrHexString(organizerId)) {
                    return res.status(400).json({
                        message: 'Invalid organizer Id'
                    });
                }

                const events = await EventModel.find({
                    organizerId
                }).select('_id');

                const eventIds = events.map(event => event._id);

                filter.eventId = {
                    $in: eventIds
                };

                if (eventId !== undefined) {
                    filter.eventId.$eq = eventId;
                }
            }

            if (status !== undefined) {
                if (typeof status !== 'string' ||
                    !['active', 'cancelled'].includes(status)
                ) {
                    return res.status(400).json({
                        message : 'Invalid status'
                    });
                }

                filter.status = status;
            }

            const reservations = await ReservationModel.find(filter)
            .select('-__v')
            .populate('userId', 'firstname lastname username')
            .populate('eventId', 'title category location date price')
            .sort({createdAt : -1});

            return res.status(200).json(reservations);


        } catch (error) {
            return res.status(500).json({
                message : 'Internal server error'
            });
        }
    }

    cancelReservation = async (req: express.Request, res: express.Response) => {
        try {
            const id = req.params.id;
            const {userId} = req.body ?? {};

            if (!mongoose.isObjectIdOrHexString(id)) {
                return res.status(400).json({
                    message : 'Invalid reservation Id'
                });
            }

            if (!mongoose.isObjectIdOrHexString(userId)) {
                return res.status(400).json({
                    message : 'Invalid user Id'
                });
            }

            const user = await UserModel.findById(userId);
            if (!user) {
                return res.status(404).json({
                    message : 'User not found'
                });
            }

            if (user.role !== 'visitor' || user.blocked) {
                return res.status(403).json({
                    message : 'You cannot cancel reservation'
                });
            }

            const reservation = await ReservationModel.findById(id);
            if (!reservation) {
                return res.status(404).json({
                    message : 'Reservation not found'
                });
            }

            if (reservation.userId.toString() !== user.id) {
                return res.status(403).json({
                    message : 'You cannot cancel reservation'
                });
            }

            if (reservation.status === 'cancelled') {
                return res.status(409).json({
                    message : 'Reservation has been already cancelled'
                });
            }

            const event = await EventModel.findById(reservation.eventId);
            if (!event) {
                return res.status(404).json({
                    message : 'Event not found'
                });
            }

            if (event.date <= new Date()) {
                return res.status(409).json({
                    message : 'Event has passed'
                });
            }

            reservation.status = 'cancelled';
            await reservation.save();

            return res.status(200).json(reservation);

        } catch (error) {
            if (error instanceof mongoose.Error.ValidationError) {
                return res.status(400).json({
                    message : error.message
                });
            }

            return res.status(500).json({
                message : 'Internal server error'
            });
        }
    }
}