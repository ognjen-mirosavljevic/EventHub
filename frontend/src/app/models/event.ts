export interface Event {
    _id : string,
    title : string,
    description : string,
    category : EventCategory,
    location : string,
    date : string,
    price : number,
    capacity : number,
    organizerId : string | OrganizerInfo,
    status : EventStatus
}

export type EventCategory = 'music' | 'sport' | 'education' | 'culture' | 'other';
export type EventStatus = 'pending' | 'approved' | 'rejected';
export interface OrganizerInfo {
    _id : string,
    firstname : string,
    lastname : string,
    username : string
}

export interface EventFilter {
    category ?: EventCategory;
    status ?: EventStatus;
    organizerId ?: string;
    search ?: string;
    minPrice ?: number;
    maxPrice ?: number;
    dateFrom ?: string;
    dateTo ?: string;
    sortBy ?: EventSort;
}

export type EventSort =
    'dateAsc' | 'dateDesc' |
    'priceAsc' | 'priceDesc' |
    'title' | 'capacity';

export interface EventRequest {
    title : string;
    description : string;
    category : EventCategory;
    location : string;
    date : string;
    price : number;
    capacity : number;
    organizerId : string
}

export interface EventAvailability {
    eventId: string;
    capacity: number;
    reservedSeats: number;
    availableSeats: number;
}