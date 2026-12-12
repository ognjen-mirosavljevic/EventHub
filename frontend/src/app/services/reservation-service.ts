import { HttpClient, HttpParams } from '@angular/common/http';
import { inject, Service, signal } from '@angular/core';
import { Reservation, ReservationFilter, ReservationRequest } from '../models/reservation';
import { Observable } from 'rxjs';

@Service()
export class ReservationService {
    private http = inject(HttpClient);
    private url = 'http://localhost:4000/reservations';

    private _reservations = signal<Reservation[]>([]);
    readonly reservations = this._reservations.asReadonly();

    getAllReservations(filters: ReservationFilter = {}) : void {
        let params = new HttpParams();

        if (filters.eventId !== undefined) {
            params = params.set('eventId', filters.eventId);
        }

        if (filters.organizerId !== undefined) {
            params = params.set('organizerId', filters.organizerId);
        }

        if (filters.status !== undefined) {
            params = params.set('status', filters.status);
        }

        if (filters.userId !== undefined) {
            params = params.set('userId', filters.userId);
        }

        this.http.get<Reservation[]>(this.url, {params}).subscribe({
            next : reservations => this._reservations.set(reservations),
            error : err => {
                this._reservations.set([]);
                console.error(err);
            } 
        })
    } 

    addReservation(
        reservation: ReservationRequest
    ) : Observable<Reservation> {
        return this.http.post<Reservation>(`${this.url}`, reservation);
    }

    cancelReservation(
        id : string,
        userId : string
    ) : Observable<Reservation> {
        return this.http.patch<Reservation>(`${this.url}/${id}/cancel`, {userId});
    }

}
