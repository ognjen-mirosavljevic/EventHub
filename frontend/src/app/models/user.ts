export interface User {
    _id : string,
    firstname : string,
    lastname : string,
    username : string,
    role : UserRole,
    blocked? : boolean
}

export type UserRole = 'visitor' | 'organizer' | 'admin';
