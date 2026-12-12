import express from 'express';
import { UserController } from '../controllers/user.controller.js';

const userRouter = express.Router();

userRouter.route('/login').post((req, res) => {
    new UserController().login(req, res);
});

userRouter.route('/register').post((req, res) => {
    new UserController().register(req, res);
});

userRouter.route('/').get((req, res) => {
    new UserController().getAllUsers(req, res);
});

userRouter.route('/:id/role').patch((req, res) => {
    new UserController().changeRole(req, res);
});

userRouter.route('/:id/blocked').patch((req, res) => {
    new UserController().blockUser(req, res);
});

export default userRouter;