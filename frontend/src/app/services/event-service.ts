import { HttpClient, HttpParams } from '@angular/common/http';
import { inject, Service, signal } from '@angular/core';
import { Event, EventAvailability, EventFilter, EventRequest } from '../models/event';
import { Observable } from 'rxjs';

@Service()
export class EventService {
    private http = inject(HttpClient);
    private url = 'http://localhost:4000/events';

    private _events = signal<Event[]>([]);
    readonly events = this._events.asReadonly();

    getAllEvents(filters: EventFilter = {}) : void {
        let params = new HttpParams();
        if (filters.category !== undefined) {
            params = params.set('category', filters.category);
        }

        if (filters.minPrice !== undefined) {
            params = params.set('minPrice', filters.minPrice);
        }

        if (filters.maxPrice !== undefined) {
            params = params.set('maxPrice', filters.maxPrice);
        }

        if (filters.dateFrom !== undefined) {
            params = params.set('dateFrom', filters.dateFrom);
        }

        if (filters.dateTo !== undefined) {
            params = params.set('dateTo', filters.dateTo);
        }

        if (filters.status !== undefined) {
            params = params.set('status', filters.status);
        }
        
        if (filters.sortBy !== undefined) {
            params = params.set('sortBy', filters.sortBy);
        }

        if (filters.organizerId !== undefined) {
            params = params.set('organizerId', filters.organizerId);
        }

        if (filters.search?.trim()) {
            params = params.set('search', filters.search.trim());
        }

        this.http.get<Event[]>(this.url, {params}).subscribe({
            next : events => this._events.set(events),
            error: err => {
                this._events.set([]);
                console.error(err);
            }
        })
    }

    getEventById(id : string) : Observable<Event> {
        return this.http.get<Event>(`${this.url}/${id}`);
    }

    addEvent(event: EventRequest) : Observable<Event> {
        return this.http.post<Event>(`${this.url}`, event);
    }

    updateEvent(id: string, event: EventRequest) : Observable<Event> {
        return this.http.put<Event>(`${this.url}/${id}`, event);
    }

    deleteEvent(id: string, organizerId : string) : Observable<{message : string}> {
        let params = new HttpParams();
        if (organizerId) {
            params = params.set('organizerId', organizerId);
        }
        return this.http.delete<{message : string}>(`${this.url}/${id}`, {params});
    }

    changeStatus(
        id : string,
        status : 'approved' | 'rejected',
        adminId : string
    ) : Observable<Event> {
        return this.http.patch<Event>(`${this.url}/${id}/status`, {status, adminId});
    }

    getAvailableSeats(id: string) : Observable<EventAvailability> {
        return this.http.get<EventAvailability>(`${this.url}/${id}/availability`);
    }
}
