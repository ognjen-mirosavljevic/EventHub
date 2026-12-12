import {
  Component,
  computed,
  inject,
  OnInit,
  signal
} from '@angular/core';

import { DatePipe } from '@angular/common';
import { Router } from '@angular/router';

import { EventService } from '../../../services/event-service';
import { UserService } from '../../../services/user-service';

import {
  Event,
  EventCategory,
  EventStatus
} from '../../../models/event';

@Component({
  imports: [DatePipe],
  selector: 'app-admin-events',
  styleUrl: './admin-events.css',
  templateUrl: './admin-events.html',
})
export class AdminEvents implements OnInit {

  private eventService = inject(EventService);
  private userService = inject(UserService);
  private router = inject(Router);

  readonly events = this.eventService.events;

  errorMessage = signal('');
  successMessage = signal('');

  search = signal('');
  selectedStatus = signal<EventStatus | ''>('');
  selectedCategory = signal<EventCategory | ''>('');

  processingId = signal<string | null>(null);

  totalEvents = computed(() => this.events().length);

  approvedEvents = computed(() =>
    this.events()
      .filter(event => event.status === 'approved').length
  );

  pendingEvents = computed(() =>
    this.events()
      .filter(event => event.status === 'pending').length
  );

  rejectedEvents = computed(() =>
    this.events()
      .filter(event => event.status === 'rejected').length
  );

  filteredEvents = computed(() => {

    const search = this.search().trim().toLowerCase();
    const status = this.selectedStatus();
    const category = this.selectedCategory();

    return this.events().filter(event => {

      const matchesSearch =
        event.title.toLowerCase().includes(search) ||
        event.location.toLowerCase().includes(search) ||
        this.getOrganizerName(event).toLowerCase().includes(search);

      const matchesStatus =
        !status || event.status === status;

      const matchesCategory =
        !category || event.category === category;

      return matchesSearch &&
             matchesStatus &&
             matchesCategory;
    });
  });

  ngOnInit(): void {
    this.loadEvents();
  }

  loadEvents(): void {
    const admin = this.userService.currentUser();

    if (!admin || admin.role !== 'admin') {
      this.router.navigate(['/login']);
      return;
    }

    this.eventService.getAllEvents();
  }

  resetFilters(): void {
    this.search.set('');
    this.selectedStatus.set('');
    this.selectedCategory.set('');
  }

  getOrganizerName(event: Event): string {

    const organizer = event.organizerId;

    if (!organizer || typeof organizer === 'string') {
      return 'Unknown organizer';
    }

    return `${organizer.firstname} ${organizer.lastname}`;
  }

  changeStatus(
    event: Event,
    status: 'approved' | 'rejected'
  ): void {

    this.errorMessage.set('');
    this.successMessage.set('');

    if (this.processingId() !== null) {
      return;
    }

    const admin = this.userService.currentUser();

    if (!admin || admin.role !== 'admin') {
      this.errorMessage.set('Invalid administrator');
      return;
    }

    if (event.status === status) {
      return;
    }

    this.processingId.set(event._id);

    this.eventService.changeStatus(
      event._id,
      status,
      admin._id
    ).subscribe({

      next: () => {
        this.successMessage.set(
          status === 'approved'
            ? 'Event successfully approved'
            : 'Event successfully rejected'
        );

        this.processingId.set(null);
        this.loadEvents();
      },

      error: err => {
        this.errorMessage.set(
          err.error?.message || 'Failed to change event status'
        );

        this.processingId.set(null);
      }
    });
  }
}