import { Component, inject, OnInit } from '@angular/core';
import { EventService } from '../../services/event-service';
import { FormBuilder, ReactiveFormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { DatePipe } from '@angular/common';
import { EventCategory, EventFilter, EventSort } from '../../models/event';

@Component({
  imports: [ReactiveFormsModule, RouterLink, DatePipe],
  selector: 'app-visitor',
  styleUrl: './visitor.css',
  templateUrl: './visitor.html',
})
export class Visitor implements OnInit {
  ngOnInit(): void {
    this.eventService.getAllEvents({
      status : 'approved'
    });
  }
  private eventService = inject(EventService);
  private fb = inject(FormBuilder);

  readonly events = this.eventService.events;

  filterForm = this.fb.group({
    search: this.fb.nonNullable.control(''),
    category: this.fb.nonNullable.control<EventCategory | ''>(''),
    minPrice: this.fb.control<number | null>(null),
    maxPrice: this.fb.control<number | null>(null),
    dateFrom: this.fb.nonNullable.control(''),
    dateTo: this.fb.nonNullable.control(''),
    sortBy: this.fb.nonNullable.control<EventSort>('dateAsc')
  });

  applyFilters() : void {
    const values = this.filterForm.getRawValue();

    const filters: EventFilter = {
        status: 'approved',
        search: values.search || undefined,
        category: values.category || undefined,
        minPrice: values.minPrice ?? undefined,
        maxPrice : values.maxPrice ?? undefined,
        dateFrom : values.dateFrom || undefined,
        dateTo : values.dateTo || undefined,
        sortBy : values.sortBy || undefined
    };

    this.eventService.getAllEvents(filters);
  }

  resetFilters() : void {
    this.filterForm.reset();
    this.eventService.getAllEvents({
      status : 'approved'
    });
  } 


}
