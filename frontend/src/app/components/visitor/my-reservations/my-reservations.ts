import {
  Component,
  computed,
  inject,
  OnInit,
  signal
} from '@angular/core';

import { ReservationService } from '../../../services/reservation-service';
import { UserService } from '../../../services/user-service';
import { Router } from '@angular/router';
import { DatePipe } from '@angular/common';

import {
  Reservation,
  ReservationEventInfo,
  ReservationStatus
} from '../../../models/reservation';

@Component({
  imports: [DatePipe],
  selector: 'app-my-reservations',
  styleUrl: './my-reservations.css',
  templateUrl: './my-reservations.html',
})
export class MyReservations implements OnInit {

  private reservationService = inject(ReservationService);
  private userService = inject(UserService);
  private router = inject(Router);

  readonly reservations = this.reservationService.reservations;

  errorMessage = signal('');
  successMessage = signal('');

  selectedStatus = signal<ReservationStatus | ''>('');

  totalReservations = computed(() => {
    return this.reservations().length;
  });

  activeReservations = computed(() => {
    return this.reservations()
      .filter(reservation => reservation.status === 'active')
      .length;
  });

  cancelledReservations = computed(() => {
    return this.reservations()
      .filter(reservation => reservation.status === 'cancelled')
      .length;
  });

  ngOnInit(): void {
    this.loadReservations();
  }

  loadReservations(): void {
    const user = this.userService.currentUser();

    if (!user) {
      this.router.navigate(['/login']);
      return;
    }

    this.reservationService.getAllReservations({
      userId: user._id,
      status: this.selectedStatus() || undefined
    });
  }

  changeFilter(status: ReservationStatus | ''): void {
    this.errorMessage.set('');
    this.successMessage.set('');

    this.selectedStatus.set(status);
    this.loadReservations();
  }

  getEventInfo(
    reservation: Reservation
  ): ReservationEventInfo | null {

    if (!reservation.eventId ||
        typeof reservation.eventId === 'string') {
      return null;
    }

    return reservation.eventId;
  }

  canCancel(reservation: Reservation): boolean {
    const event = this.getEventInfo(reservation);

    if (!event) {
      return false;
    }

    const eventDate = new Date(event.date);

    return reservation.status === 'active' &&
           eventDate > new Date();
  }

  cancelReservation(reservation: Reservation): void {
    this.errorMessage.set('');
    this.successMessage.set('');

    const user = this.userService.currentUser();

    if (!user) {
      this.errorMessage.set('User does not exist');
      return;
    }

    if (!this.canCancel(reservation)) {
      this.errorMessage.set('Reservation cannot be cancelled');
      return;
    }

    this.reservationService.cancelReservation(
      reservation._id,
      user._id
    ).subscribe({
      next: () => {
        this.successMessage.set(
          'Successfully cancelled reservation'
        );

        this.loadReservations();
      },
      error: err => {
        this.errorMessage.set(
          err.error?.message || 'Failed cancellation'
        );
      }
    });
  }
}