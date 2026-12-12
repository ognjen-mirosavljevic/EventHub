import { EventCategory } from "./event";

export interface Reservation {
    _id : string;
    userId : string | ReservationUserInfo;
    eventId: string | ReservationEventInfo;
    quantity: number;
    totalPrice : number;
    createdAt : string;
    status : ReservationStatus;
}

export interface ReservationUserInfo {
    _id: string;
    firstname: string;
    lastname: string;
    username: string;
}

export interface ReservationEventInfo {
    _id: string;
    title: string;
    category: EventCategory;
    location: string;
    date: string;
    price: number;
}

export interface ReservationRequest {
    userId: string;
    eventId: string;
    quantity: number;
}

export interface ReservationFilter {
    userId?: string;
    eventId?: string;
    organizerId?: string;
    status?: ReservationStatus;
}

export type ReservationStatus = 'active' | 'cancelled';