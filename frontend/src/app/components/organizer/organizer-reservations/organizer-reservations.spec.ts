import { ComponentFixture, TestBed } from '@angular/core/testing';
import { OrganizerReservations } from './organizer-reservations';

describe('OrganizerReservations', () => {
  let component: OrganizerReservations;
  let fixture: ComponentFixture<OrganizerReservations>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [OrganizerReservations],
    }).compileComponents();

    fixture = TestBed.createComponent(OrganizerReservations);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
