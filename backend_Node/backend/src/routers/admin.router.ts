import express from 'express';
import { AdminController } from '../controllers/admin.controller.js';

const adminRouter = express.Router();

adminRouter.route('/statistics').get((req, res) => {
    new AdminController().getStatistics(req, res);
});

export default adminRouter;