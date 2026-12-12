import express from 'express';
import UserModel from '../models/user.js';
import mongoose from 'mongoose';

export class UserController {
    login = async (req : express.Request, res : express.Response) => {
        try {
            const { username, password } = req.body ?? {};

            if (
                typeof username !== 'string' ||
                typeof password !== 'string'
            ) {
                return res.status(400).json({
                    message: 'Invalid field type'
                });
            }

            if (!username.trim() || !password.trim()) {
                return res.status(400).json({
                    message: 'All fields are required'
                });
            }

            const user = await UserModel.findOne({
                username: username.trim(),
                password
            });

            if (!user) {
                return res.status(401).json({
                    message: 'Invalid username or password'
                });
            }

            if (user.blocked) {
                return res.status(403).json({
                    message : 'Account is blocked'
                });
            }

            return res.status(200).json({
                _id : user._id,
                firstname : user.firstname,
                lastname: user.lastname,
                username : user.username,
                role : user.role
            });
        } catch (error) {
            return res.status(500).json({
                message : 'Internal server error'
            });
        }
    }

    register = async(req: express.Request, res: express.Response) => {
        try {
            const {firstname, lastname, username, password} = req.body ?? {};

            if (!firstname || !lastname || !username || !password) {
                return res.status(400).json({
                    message : 'All fields are required'
                });
            }

            if (
                typeof firstname !== 'string' ||
                typeof lastname !== 'string' ||
                typeof username !== 'string' ||
                typeof password !== 'string'
            ) {
                return res.status(400).json({
                    message : 'Invalid field type'
                });
            }

            if (
                !firstname.trim() ||
                !lastname.trim() ||
                !username.trim() ||
                !password.trim()
            ) {
                return res.status(400).json({
                    message: 'All fields are required'
                });
            }

            const existingUser = await UserModel.findOne({
                username : username.trim()
            });

            if (existingUser) {
                return res.status(409).json({
                    message : 'Username already exists'
                });
            }

            const user = new UserModel({
                firstname,
                lastname,
                username,
                password,
                role : 'visitor',
                blocked : false
            });

            await user.save();

            return res.status(201).json({
                message : 'Registration successful'
            });
        } catch (error) {
            if (
                error instanceof mongoose.mongo.MongoServerError &&
                error.code === 11000
            ) {
                return res.status(409).json({
                    message : 'Username already exists'
                });
            }

            return res.status(500).json({
                message: 'Internal server error'
            });
        }
    }

    getAllUsers = async (req: express.Request, res: express.Response) => {
        try {
            const users = await UserModel.find().select('-password -__v').sort({username : 1});
            return res.status(200).json(users)
        } catch(error) {
            return res.status(500).json({
                message : 'Internal server error'
            });
        }
    }

    changeRole = async (req: express.Request, res: express.Response) => {
        try {
            const id = req.params.id;
            const {role} = req.body ?? {};

            if (!['visitor', 'organizer', 'admin'].includes(role)) {
                return res.status(400).json({
                    message : 'Invalid user role'
                });
            }

            if (!mongoose.isObjectIdOrHexString(id)) {
                return res.status(400).json({
                    message : 'Invalid user ID'
                });
            }

            const user = await UserModel.findByIdAndUpdate(
                id,
                { role : role },
                {new : true, runValidators : true}
            ).select('-password -__v');

            if (!user) return res.status(404).json({
                message : 'User not found'
            });

            return res.status(200).json(user);

        } catch (error) {
            return res.status(500).json({
                message : 'Internal server error'
            });
        }
    }

    blockUser = async (req : express.Request, res : express.Response) => {
        try {
            const id = req.params.id;
            const {blocked} = req.body ?? {};

            if (typeof blocked !== 'boolean') {
                return res.status(400).json({
                    message : 'Invalid blocked value'
                });
            }

            if (!mongoose.isObjectIdOrHexString(id)) {
                return res.status(400).json({
                    message : 'Invalid user ID'
                });
            }
            const user = await UserModel.findByIdAndUpdate(
                id,
                {blocked : blocked},
                {new : true, runValidators : true}
            ).select('-password -__v');

            if (!user) return res.status(404).json({
                message : 'User not found'
            });

            return res.status(200).json(user);
        } catch (error) {
            return res.status(500).json({
                message : 'Internal server error'
            });
        }
    }
}