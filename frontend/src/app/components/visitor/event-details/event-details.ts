import { Component, inject, OnInit, signal } from '@angular/core';
import { EventService } from '../../../services/event-service';
import { ActivatedRoute, Router } from '@angular/router';
import { Event, EventAvailability } from '../../../models/event';
import { DatePipe } from '@angular/common';
import { ReservationService } from '../../../services/reservation-service';
import { UserService } from '../../../services/user-service';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ReservationRequest } from '../../../models/reservation';

@Component({
  imports: [DatePipe, ReactiveFormsModule],
  selector: 'app-event-details',
  styleUrl: './event-details.css',
  templateUrl: './event-details.html',
})
export class EventDetails implements OnInit {
  ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get('id');

    if (!id) {
        this.errorMessage.set('Id not found');
        return;
    }

    this.eventService.getEventById(id).subscribe({
        next: event => {
            if (event.status !== 'approved') {
                this.errorMessage.set('Event is not approved');
                return;
            }

            this.event.set(event);
            this.loadAvailability(id);
        },
        error: err => {
            this.errorMessage.set(
                err.error?.message || 'Getting event by ID has failed'
            );
        }
    });
  }

  private eventService = inject(EventService);
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private reservationService = inject(ReservationService);
  private userService = inject(UserService);
  private fb = inject(FormBuilder);

  reservationForm = this.fb.nonNullable.group({
    quantity: [1, [
        Validators.required,
        Validators.min(1)
    ]]
  });

  event = signal<Event | null>(null);

  availability = signal<EventAvailability | null>(null);

  errorMessage = signal('');
  successMessage = signal('');

  loadAvailability(id: string): void {
    this.eventService.getAvailableSeats(id).subscribe({
        next: availability => {
            this.availability.set(availability);
        },
        error: err => {
            this.errorMessage.set(
                err.error?.message || 'Getting available seats has failed'
            );
        }
    });
  }

  goBack(): void {
    this.router.navigate(['/visitor/events']);
  }

  getOrganizerName(): string {
    const organizer = this.event()?.organizerId;

    if (!organizer || typeof organizer === 'string') {
        return 'Unknown organizer';
    }

    return `${organizer.firstname} ${organizer.lastname}`;
  }
  getTotalPrice(): number {
    const quantity = this.reservationForm.controls.quantity.value;
    const price = this.event()?.price ?? 0;

    return quantity * price;
  }

  reserve(): void {
    this.errorMessage.set('');
    this.successMessage.set('');

    if (this.reservationForm.invalid) {
      this.errorMessage.set('Invalid reservation form');
      return;
    }

    const user = this.userService.currentUser();
    const event = this.event();
    const availability = this.availability();

    if (!user || !event || !availability) {
      this.errorMessage.set("Data doesn't exist");
      return;
    }

    const {quantity} = this.reservationForm.getRawValue();
    if (!Number.isInteger(quantity) ||
      quantity < 1 ||
      quantity > availability.availableSeats) {

      this.errorMessage.set('Invalid ticket quantity');
      return;
    }

    const date = new Date(event.date);
    if (date <= new Date()) {
      this.errorMessage.set('Date must be in future');
      return;
    }

    const reservation : ReservationRequest = {
      userId : user._id,
      eventId : event._id,
      quantity : Number(quantity)
    }

    this.reservationService.addReservation(reservation).subscribe({
      next: () => {
          this.successMessage.set('Reservation successful');
          this.reservationForm.reset();
          this.loadAvailability(event._id);
      },
      error: err => {
          this.errorMessage.set(
              err.error?.message || 'Reservation failed'
          );
      }
    });
  }
}
