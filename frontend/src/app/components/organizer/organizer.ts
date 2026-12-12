import { Component, computed, inject, OnInit, signal } from '@angular/core';
import { EventService } from '../../services/event-service';
import { UserService } from '../../services/user-service';
import { Router } from '@angular/router';
import { DatePipe } from '@angular/common';
import { Event } from '../../models/event';

@Component({
  imports: [DatePipe],
  selector: 'app-organizer',
  styleUrl: './organizer.css',
  templateUrl: './organizer.html',
})
export class Organizer implements OnInit {

  private eventService = inject(EventService);
  private userService = inject(UserService);
  private router = inject(Router);

  readonly events = this.eventService.events;

  errorMessage = signal('');
  successMessage = signal('');

  totalEvents = computed(() => {
    return this.events().length;
  });

  approvedEvents = computed(() => {
    return this.events()
      .filter(event => event.status === 'approved').length;
  });

  pendingEvents = computed(() => {
    return this.events()
      .filter(event => event.status === 'pending').length;
  });

  rejectedEvents = computed(() => {
    return this.events()
      .filter(event => event.status === 'rejected').length;
  });

  ngOnInit(): void {
    this.loadEvents();
  }

  loadEvents(): void {
    const user = this.userService.currentUser();

    if (!user || user.role !== 'organizer') {
      this.router.navigate(['/login']);
      return;
    }

    this.eventService.getAllEvents({
      organizerId: user._id
    });
  }

  addEvent(): void {
    this.router.navigate(['/organizer/events/add']);
  }

  editEvent(event: Event): void {
    this.router.navigate([
      '/organizer/events',
      event._id,
      'edit'
    ]);
  }

  deleteEvent(event: Event): void {
    this.errorMessage.set('');
    this.successMessage.set('');

    const user = this.userService.currentUser();

    if (!user || user.role !== 'organizer') {
      this.errorMessage.set('Invalid organizer');
      return;
    }

    if (!confirm(`Are you sure you want to delete ${event.title}?`)) {
      return;
    }

    this.eventService.deleteEvent(
      event._id,
      user._id
    ).subscribe({
      next: response => {
        this.successMessage.set(response.message);
        this.loadEvents();
      },
      error: err => {
        this.errorMessage.set(
          err.error?.message || 'Failed to delete event'
        );
      }
    });
  }
}