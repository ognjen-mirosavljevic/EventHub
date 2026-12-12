import { Routes } from '@angular/router';
import { Login } from './components/login/login';
import { Register } from './components/register/register';
import { Visitor } from './components/visitor/visitor';
import { Organizer } from './components/organizer/organizer';
import { Admin } from './components/admin/admin';
import { EventDetails } from './components/visitor/event-details/event-details';
import { MyReservations } from './components/visitor/my-reservations/my-reservations';
import { EventForm } from './components/organizer/event-form/event-form';
import { OrganizerReservations } from './components/organizer/organizer-reservations/organizer-reservations';
import { AdminUsers } from './components/admin/admin-user/admin-user';
import { AdminEvents } from './components/admin/admin-events/admin-events';

export const routes: Routes = [
    {path : '', redirectTo : 'login', pathMatch : 'full'},
    {path : 'login', component : Login},
    {path : 'register', component : Register},

    {path : 'visitor/events', component: Visitor},
    {path: 'visitor/events/:id', component : EventDetails},
    {path: 'visitor/reservations', component: MyReservations},

    {path : 'organizer/events', component : Organizer},
    {path : 'organizer/events/add', component: EventForm},
    {path: 'organizer/events/:id/edit', component : EventForm},
    {path: 'organizer/reservations', component: OrganizerReservations},

    {path : 'admin/dashboard', component: Admin},
    {path: 'admin/users', component: AdminUsers},
    {path: 'admin/events', component : AdminEvents},

    {path : '**', redirectTo : 'login'}
];
