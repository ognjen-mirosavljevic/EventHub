import {
  Component,
  computed,
  inject,
  OnInit,
  signal
} from '@angular/core';

import { EventService } from '../../../services/event-service';
import { UserService } from '../../../services/user-service';
import { ActivatedRoute, Router } from '@angular/router';

import {
  FormBuilder,
  ReactiveFormsModule,
  Validators
} from '@angular/forms';

import {
  EventCategory,
  EventRequest
} from '../../../models/event';

@Component({
  imports: [ReactiveFormsModule],
  selector: 'app-event-form',
  styleUrl: './event-form.css',
  templateUrl: './event-form.html',
})
export class EventForm implements OnInit {

  private eventService = inject(EventService);
  private userService = inject(UserService);
  private router = inject(Router);
  private route = inject(ActivatedRoute);
  private fb = inject(FormBuilder);

  eventId = signal<string | null>(null);

  isEditMode = computed(() => this.eventId() !== null);

  errorMessage = signal('');

  loading = signal(false);
  saving = signal(false);
  loadFailed = signal(false);

  eventForm = this.fb.nonNullable.group({
    title: ['', Validators.required],
    description: ['', Validators.required],

    category: this.fb.nonNullable.control<EventCategory>(
      'music',
      Validators.required
    ),

    location: ['', Validators.required],
    date: ['', Validators.required],

    price: [0, [
      Validators.required,
      Validators.min(0)
    ]],

    capacity: [1, [
      Validators.required,
      Validators.min(1)
    ]]
  });

  ngOnInit(): void {
    const user = this.userService.currentUser();

    if (!user || user.role !== 'organizer') {
      this.router.navigate(['/login']);
      return;
    }

    const id = this.route.snapshot.paramMap.get('id');

    this.eventId.set(id);

    if (id) {
      this.loadEvent(id);
    }
  }

  loadEvent(id: string): void {
    this.loading.set(true);
    this.loadFailed.set(false);
    this.errorMessage.set('');

    this.eventService.getEventById(id).subscribe({
      next: event => {

        const organizerId =
          typeof event.organizerId === 'string'
            ? event.organizerId
            : event.organizerId?._id;

        if (organizerId !== this.userService.currentUser()?._id) {
          this.errorMessage.set('You cannot edit this event');
          this.loadFailed.set(true);
          this.loading.set(false);
          return;
        }

        this.eventForm.patchValue({
          title: event.title,
          description: event.description,
          category: event.category,
          location: event.location,
          date: this.formatDate(event.date),
          price: event.price,
          capacity: event.capacity
        });

        this.loading.set(false);
      },

      error: err => {
        this.errorMessage.set(
          err.error?.message || 'Failed to load event'
        );

        this.loadFailed.set(true);
        this.loading.set(false);
      }
    });
  }

  private formatDate(value: string): string {
    const date = new Date(value);

    const localDate = new Date(
      date.getTime() - date.getTimezoneOffset() * 60000
    );

    return localDate.toISOString().slice(0, 16);
  }

  saveEvent(): void {

    if (this.loading() || this.saving() || this.loadFailed()) {
      return;
    }

    this.errorMessage.set('');

    if (this.eventForm.invalid) {
      this.eventForm.markAllAsTouched();
      this.errorMessage.set('Invalid event form');
      return;
    }

    const user = this.userService.currentUser();

    if (!user || user.role !== 'organizer') {
      this.errorMessage.set('Invalid organizer');
      return;
    }

    const values = this.eventForm.getRawValue();

    if (!values.title.trim() ||
        !values.description.trim() ||
        !values.location.trim()) {

      this.errorMessage.set('All fields are required');
      return;
    }

    const date = new Date(values.date);

    if (Number.isNaN(date.getTime()) || date <= new Date()) {
      this.errorMessage.set('Event date must be in the future');
      return;
    }

    if (!Number.isInteger(values.capacity)) {
      this.errorMessage.set('Capacity must be an integer');
      return;
    }

    const event: EventRequest = {
      ...values,
      title: values.title.trim(),
      description: values.description.trim(),
      location: values.location.trim(),
      date: date.toISOString(),
      organizerId: user._id
    };

    const id = this.eventId();

    const request = id
      ? this.eventService.updateEvent(id, event)
      : this.eventService.addEvent(event);

    this.saving.set(true);

    request.subscribe({
      next: () => {
        this.saving.set(false);
        this.router.navigate(['/organizer/events']);
      },

      error: err => {
        this.errorMessage.set(
          err.error?.message || 'Failed to save event'
        );

        this.saving.set(false);
      }
    });
  }

  goBack(): void {
    this.router.navigate(['/organizer/events']);
  }
}