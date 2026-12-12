import {
  Component,
  computed,
  inject,
  OnInit,
  signal
} from '@angular/core';

import { DatePipe } from '@angular/common';
import { Router } from '@angular/router';

import { ReservationService } from '../../../services/reservation-service';
import { UserService } from '../../../services/user-service';
import { EventService } from '../../../services/event-service';

import {
  Reservation,
  ReservationEventInfo,
  ReservationUserInfo,
  ReservationStatus
} from '../../../models/reservation';

@Component({
  imports: [DatePipe],
  selector: 'app-organizer-reservations',
  styleUrl: './organizer-reservations.css',
  templateUrl: './organizer-reservations.html',
})
export class OrganizerReservations implements OnInit {

  private reservationService = inject(ReservationService);
  private userService = inject(UserService);
  private eventService = inject(EventService);
  private router = inject(Router);

  readonly reservations = this.reservationService.reservations;
  readonly events = this.eventService.events;

  selectedStatus = signal<ReservationStatus | ''>('');
  selectedEventId = signal('');

  totalReservations = computed(() => {
    return this.reservations().length;
  });

  activeReservations = computed(() => {
    return this.reservations()
      .filter(reservation => reservation.status === 'active')
      .length;
  });

  totalReservedSeats = computed(() => {
    return this.reservations()
      .filter(reservation => reservation.status === 'active')
      .reduce((sum, reservation) => sum + reservation.quantity, 0);
  });

  totalRevenue = computed(() => {
    return this.reservations()
      .filter(reservation => reservation.status === 'active')
      .reduce((sum, reservation) => sum + reservation.totalPrice, 0);
  });

  ngOnInit(): void {
    const user = this.userService.currentUser();

    if (!user || user.role !== 'organizer') {
      this.router.navigate(['/login']);
      return;
    }

    this.eventService.getAllEvents({
      organizerId: user._id
    });

    this.loadReservations();
  }

  loadReservations(): void {
    const user = this.userService.currentUser();

    if (!user || user.role !== 'organizer') {
      this.router.navigate(['/login']);
      return;
    }

    this.reservationService.getAllReservations({
      organizerId: user._id,
      eventId: this.selectedEventId() || undefined,
      status: this.selectedStatus() || undefined
    });
  }

  changeStatusFilter(status: ReservationStatus | ''): void {
    this.selectedStatus.set(status);
    this.loadReservations();
  }

  changeEventFilter(eventId: string): void {
    this.selectedEventId.set(eventId);
    this.loadReservations();
  }

  resetFilters(): void {
    this.selectedStatus.set('');
    this.selectedEventId.set('');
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

  getUserInfo(
    reservation: Reservation
  ): ReservationUserInfo | null {

    if (!reservation.userId ||
        typeof reservation.userId === 'string') {
      return null;
    }

    return reservation.userId;
  }
}