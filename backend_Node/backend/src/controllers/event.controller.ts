import express from 'express';
import mongoose from 'mongoose';
import EventModel from '../models/event.js';
import UserModel from '../models/user.js';
import ReservationModel from '../models/reservation.js';

export class EventController {
    addEvent = async (req: express.Request, res: express.Response) => {
        try {
            const {
                title,
                description,
                category,
                location,
                date,
                price,
                capacity,
                organizerId
            } = req.body ?? {};

            if (!mongoose.isObjectIdOrHexString(organizerId)) {
                return res.status(400).json({
                    message : 'Invalid organizer ID'
                });
            }

            const organizer = await UserModel.findById(organizerId);

            if (!organizer) {
                return res.status(404).json({
                    message : 'Organizer not found'
                });
            }

            if (organizer.role !== 'organizer' || organizer.blocked) {
                return res.status(403).json({
                    message : 'User cannot create events'
                });
            }

            if (typeof date !== 'string' || !date.trim()) {
                return res.status(400).json({
                    message: 'Invalid event date'
                });
            }

            const eventDate = new Date(date);

            if (Number.isNaN(eventDate.getTime())) {
                return res.status(400).json({
                    message : 'Invalid event date'
                });
            }

            if (eventDate <= new Date()) {
                return res.status(400).json({
                    message : 'Event date must be in the future'
                });
            }

            const event = new EventModel({
                title,
                description,
                category,
                location,
                date : eventDate,
                price,
                capacity,
                organizerId,
                status : 'pending'
            });

            await event.save();

            return res.status(201).json(event);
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

    getAllEvents = async (req: express.Request, res : express.Response) => {
        try {
            const {
                category,
                status,
                organizerId,
                search,
                minPrice,
                maxPrice,
                dateFrom,
                dateTo,
                sortBy
            } = req.query;

            let sort : Record<string, 1 | -1> = {date : 1};

            const filter : Record<string, any> = {};

            if (category !== undefined) {
                if (typeof category !== 'string' ||
                    !['music', 'sport', 'education', 'culture', 'other'].includes(category)) {
                    return res.status(400).json({
                        message: 'Invalid category'
                    });
                }

                filter.category = category;
            }

            if (status !== undefined) {
                if (typeof status !== 'string' ||
                    !['pending', 'approved', 'rejected'].includes(status)) {
                    return res.status(400).json({
                        message: 'Invalid status'
                    });
                }

                filter.status = status;
            }

            if (organizerId !== undefined) {
                if (!mongoose.isObjectIdOrHexString(organizerId)) {
                    return res.status(400).json({
                        message: 'Invalid organizer ID'
                    });
                }

                filter.organizerId = organizerId;
            }

            if (typeof search === 'string' && search.trim()) {
                filter.title = {
                    $regex: search.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&'),
                    $options : 'i'
                };
            }

            if (minPrice !== undefined) {
                if (
                    typeof minPrice !== 'string' ||
                    !minPrice.trim() ||
                    !Number.isFinite(Number(minPrice)) ||
                    Number(minPrice) < 0
                ) {
                    return res.status(400).json({
                        message: 'Invalid minimum price'
                    });
                }

                filter.price = filter.price ?? {};
                filter.price.$gte = Number(minPrice);
            }

            if (maxPrice !== undefined) {
                if (
                    typeof maxPrice !== 'string' ||
                    !maxPrice.trim() ||
                    !Number.isFinite(Number(maxPrice)) ||
                    Number(maxPrice) < 0
                ) {
                    return res.status(400).json({
                        message: 'Invalid maximum price'
                    });
                }

                filter.price = filter.price ?? {};
                filter.price.$lte = Number(maxPrice);
            }

            if (
                minPrice !== undefined &&
                maxPrice !== undefined &&
                Number(minPrice) > Number(maxPrice)
            ) {
                return res.status(400).json({
                    message: 'Minimum price cannot exceed maximum price'
                });
            }

            if (dateFrom !== undefined) {
                if (typeof dateFrom !== 'string' || !dateFrom.trim()) {
                    return res.status(400).json({
                        message: 'Invalid event date'
                    });
                }

                const filteredDate = new Date(dateFrom);

                if (Number.isNaN(filteredDate.getTime())) {
                    return res.status(400).json({
                        message : 'Invalid event date'
                    });
                }

                filter.date = filter.date ?? {};
                filter.date.$gte = filteredDate;
            }

            if (dateTo !== undefined) {
                if (typeof dateTo !== 'string' || !dateTo.trim()) {
                    return res.status(400).json({
                        message: 'Invalid event date'
                    });
                }

                const filteredDate = new Date(dateTo);

                if (Number.isNaN(filteredDate.getTime())) {
                    return res.status(400).json({
                        message : 'Invalid event date'
                    });
                }

                filter.date = filter.date ?? {};
                filter.date.$lte = filteredDate;
            }

            if (
                filter.date?.$gte &&
                filter.date?.$lte &&
                filter.date.$gte > filter.date.$lte
            ) {
                return res.status(400).json({
                    message: 'Start date cannot exceed end date'
                });
            }

            if (sortBy !== undefined) {
                switch(sortBy) {
                    case 'dateAsc' : 
                        sort = {date : 1};
                        break;
                    case 'dateDesc' : 
                        sort = {date : -1};
                        break;
                    case 'priceAsc' :
                        sort = {price : 1};
                        break;
                    case 'priceDesc' : 
                        sort = {price : -1};
                        break;
                    case 'title' :
                        sort = {title : 1};
                        break;
                    case 'capacity' :
                        sort = {capacity : -1};
                        break;
                    default :
                        sort = {date : 1};
                        break;
                }
            }


            const events = await EventModel.find(filter)
            .select('-__v')
            .populate('organizerId', 'firstname lastname username')
            .sort(sort);

            return res.status(200).json(events)

        } catch(error) {
            return res.status(500).json({
                message : 'Internal server error'
            });
        }
    }

    getEventById = async (req : express.Request, res : express.Response) => {
        try {
            const id = req.params.id;
            if (!mongoose.isObjectIdOrHexString(id)) {
                return res.status(400).json({
                    message : 'Invalid event ID'
                });
            }

            const event = await EventModel.findById(id).select('-__v').populate('organizerId', 'firstname lastname username');
            if (!event) {
                return res.status(404).json({
                    message : 'Event not found'
                });
            }

            return res.status(200).json(event);

        } catch (error) {
            return res.status(500).json({
                message : 'Internal server error'
            });
        }
    }

    updateEvent = async (req : express.Request, res: express.Response) => {
        try {
            const id = req.params.id;

            const {
                title,
                description,
                category,
                location,
                date,
                price,
                capacity,
                organizerId
            } = req.body ?? {};

            if (!mongoose.isObjectIdOrHexString(id)) {
                return res.status(400).json({
                    message : 'Invalid event ID'
                });
            }

            if (!mongoose.isObjectIdOrHexString(organizerId)) {
                return res.status(400).json({
                    message : 'Invalid organizer ID'
                });
            }

            if (typeof date !== 'string' || !date.trim()) {
                return res.status(400).json({
                    message: 'Invalid event date'
                });
            }

            const eventDate = new Date(date);

            if (Number.isNaN(eventDate.getTime())) {
                return res.status(400).json({
                    message : 'Invalid event date'
                });
            } 

            if (eventDate <= new Date()) {
                return res.status(400).json({
                    message : 'New date must be in future'
                });
            }

            const event = await EventModel.findById(id);

            if (!event) {
                return res.status(404).json({
                    message : 'Event not found'
                });
            }

            if (event.organizerId.toString() !== organizerId) {
                return res.status(403).json({
                    message : 'You cannot edit this event'
                });
            }

            const organizer = await UserModel.findById(organizerId);

            if (!organizer) {
                return res.status(404).json({
                    message : 'Organizer not found'
                });
            }

            if (organizer.role !== 'organizer' || organizer.blocked) {
                return res.status(403).json({
                    message : 'User cannot edit events'
                });
            }

            if (
                typeof capacity !== 'number' ||
                !Number.isInteger(capacity) ||
                capacity < 1
            ) {
                return res.status(400).json({
                    message: 'Invalid capacity'
                });
            }

            const reservations = await ReservationModel.find({
                eventId: event._id,
                status: 'active'
            }).select('quantity');

            const reservedSeats = reservations.reduce(
                (sum, reservation) => sum + reservation.quantity,
                0
            );

            if (capacity < reservedSeats) {
                return res.status(409).json({
                    message : 'Capacity must be bigger than reservedSeats'
                });
            }

            event.title = title;
            event.description = description;
            event.category = category;
            event.location = location;
            event.date = eventDate;
            event.price = price;
            event.capacity = capacity;
            event.status = 'pending';

            await event.save();

            return res.status(200).json(event);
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

    deleteEvent = async (req: express.Request, res: express.Response) => {
        try {
            const id = req.params.id;
            const organizerId = req.query.organizerId;

            if (!mongoose.isObjectIdOrHexString(id)) {
                return res.status(400).json({
                    message : 'Invalid event Id'
                });
            }

            if (!mongoose.isObjectIdOrHexString(organizerId)) {
                return res.status(400).json({
                    message : 'Invalid organizer Id'
                });
            }

            const organizer = await UserModel.findById(organizerId);

            if (!organizer) {
                return res.status(404).json({
                    message : 'Organizer not found'
                });
            }


            const event = await EventModel.findById(id);

            if (!event) {
                return res.status(404).json({
                    message : 'Event not found'
                });
            }

            if (organizer.role !== 'organizer' || organizer.blocked) {
                return res.status(403).json({
                    message : 'You cannot delete event'
                });
            }

            if (event.organizerId.toString() !== organizerId) {
                return res.status(403).json({
                    message: 'You cannot delete this event'
                });
            }

            const hasReservations = await ReservationModel.exists({
                eventId: event._id
            });

            if (hasReservations) {
                return res.status(409).json({
                    message : 'Cannot delete an event that has reservations'
                });
            }

            await event.deleteOne();

            return res.status(200).json({
                message : 'Event successfully deleted'
            });

        } catch (error) {
            return res.status(500).json({
                message : 'Internal server error'
            });
        }
    }

    changeStatus = async (req: express.Request, res : express.Response) => {
        try {
            const id = req.params.id;
            const {status, adminId} = req.body ?? {};

            if (!mongoose.isObjectIdOrHexString(id)) {
                return res.status(400).json({
                    message : 'Invalid event Id'
                });
            }

            if (!mongoose.isObjectIdOrHexString(adminId)) {
                return res.status(400).json({
                    message : 'Invalid admin Id'
                });
            }

            const admin = await UserModel.findById(adminId);

            if (!admin) {
                return res.status(404).json({
                    message : 'Admin not found'
                });
            }

            if (admin.role !== 'admin' || admin.blocked) {
                return res.status(403).json({
                    message : 'You cannot change status'
                });
            }

            if (!['approved', 'rejected'].includes(status)) {
                return res.status(400).json({
                    message : 'Invalid status'
                });
            }

            const event = await EventModel.findByIdAndUpdate(
                id,
                {status},
                {new : true, runValidators : true}
            ).select('-__v').populate('organizerId', 'firstname lastname username');

            if (!event) {
                return res.status(404).json({
                    message : 'Event not found'
                });
            }

            return res.status(200).json(event);

        } catch (error) {
            return res.status(500).json({
                message : 'Internal server error'
            });
        }
    }

    getAvailableSeats = async (req: express.Request, res: express.Response) => {
        try {
            const eventId = req.params.id;
            if (
                typeof eventId !== 'string' ||
                !mongoose.isObjectIdOrHexString(eventId)
            ) {
                return res.status(400).json({
                    message: 'Invalid event Id'
                });
            }

            const event = await EventModel.findById(eventId);
            if (!event) {
                return res.status(404).json({
                    message : 'Event not found'
                });
            }

            const reservations = await ReservationModel.find({
                eventId,
                status: 'active'
            }).select('quantity');

            const reservedSeats = reservations.reduce(
                (sum, reservation) => sum + reservation.quantity, 0
            );

            const availableSeats = event.capacity - reservedSeats;
            
            return res.status(200).json({
                eventId : eventId,
                capacity : event.capacity,
                reservedSeats  : reservedSeats,
                availableSeats : availableSeats
            });

        } catch (error) {
            return res.status(500).json({
                message : 'Internal server error'
            });
        }
    }
}