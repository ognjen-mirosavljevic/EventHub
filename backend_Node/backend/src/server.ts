import express from 'express';
import cors from 'cors';
import mongoose from 'mongoose';
import userRouter from './routers/user.router.js';
import eventRouter from './routers/event.router.js';
import reservationRouter from './routers/reservation.router.js';
import adminRouter from './routers/admin.router.js';

const app = express();
const router = express.Router();

app.use(cors());
app.use(express.json())

router.use('/users', userRouter);
router.use('/events', eventRouter);
router.use('/reservations', reservationRouter);
router.use('/admin', adminRouter);
app.use('/', router);


mongoose.connect('mongodb://127.0.0.1:27017/eventhub');
mongoose.connection.once('open', () => {
    console.log('MongoDB connection successful');
})

mongoose.connection.on('error', error => {
    console.log('MongoDB connection error:', error)
})

app.listen(4000, () => console.log('Express running on port 4000!'));