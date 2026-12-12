import express from 'express';
import mongoose from 'mongoose';
import UserModel from '../models/user.js';
import EventModel from '../models/event.js';
import ReservationModel from '../models/reservation.js';

export class AdminController {

    getStatistics = async (
        req: express.Request,
        res: express.Response
    ) => {
        try {

            const adminId = req.query.adminId;

            if (
                typeof adminId !== 'string' ||
                !mongoose.isObjectIdOrHexString(adminId)
            ) {
                return res.status(400).json({
                    message: 'Invalid admin ID'
                });
            }

            const admin = await UserModel.findById(adminId);

            if (!admin) {
                return res.status(404).json({
                    message: 'Admin not found'
                });
            }

            if (admin.role !== 'admin' || admin.blocked) {
                return res.status(403).json({
                    message: 'Access denied'
                });
            }
            const totalUsers = await UserModel.countDocuments();
            const totalVisitors = await UserModel.countDocuments({
                role : 'visitor'
            });
            const totalOrganizers = await UserModel.countDocuments({
                role : 'organizer'
            });
            const totalAdmins = await UserModel.countDocuments({
                role : 'admin'
            });
            const blockedUsers = await UserModel.countDocuments({
                blocked : true
            });
            const totalEvents = await EventModel.countDocuments();
            const approvedEvents = await EventModel.countDocuments({
                status : 'approved'
            });
            const pendingEvents = await EventModel.countDocuments({
                status : 'pending'
            });
            const rejectedEvents = await EventModel.countDocuments({
                status : 'rejected'
            });
            const totalReservations = await ReservationModel.countDocuments();
            const activeReservations = await ReservationModel.countDocuments({
                status : 'active'
            });
            const cancelledReservations = await ReservationModel.countDocuments({
                status : 'cancelled'
            });
            const reservations = await ReservationModel.find({
                status : 'active'
            });
            const totalReservedSeats = reservations.reduce(
                (sum, reservation) => sum + reservation.quantity, 0
            );
            const totalRevenue = reservations.reduce(
                (sum, reservation) => sum + reservation.totalPrice, 0
            );

            return res.status(200).json({
                totalUsers : totalUsers,
                totalVisitors : totalVisitors,
                totalOrganizers : totalOrganizers,
                totalAdmins : totalAdmins,
                blockedUsers : blockedUsers,
                totalEvents : totalEvents,
                approvedEvents : approvedEvents,
                pendingEvents : pendingEvents,
                rejectedEvents : rejectedEvents,
                totalReservations : totalReservations,
                activeReservations : activeReservations,
                cancelledReservations : cancelledReservations,
                totalReservedSeats : totalReservedSeats,
                totalRevenue : totalRevenue
            });
        } catch (error) {
            return res.status(500).json({
                message : 'Internal server error'
            });
        }
    }
}