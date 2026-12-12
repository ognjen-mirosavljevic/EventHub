import {
  Component,
  computed,
  inject,
  OnInit,
  signal
} from '@angular/core';

import { Router, RouterLink } from '@angular/router';
import { AdminService } from '../../services/admin-service';
import { UserService } from '../../services/user-service';
import { Statistics } from '../../models/statistics';

@Component({
  imports: [RouterLink],
  selector: 'app-admin',
  styleUrl: './admin.css',
  templateUrl: './admin.html',
})
export class Admin implements OnInit {

  private adminService = inject(AdminService);
  private userService = inject(UserService);
  private router = inject(Router);

  readonly currentUser = this.userService.currentUser;

  statistics = signal<Statistics | null>(null);

  loading = signal(false);
  errorMessage = signal('');

  approvalRate = computed(() => {
    const stats = this.statistics();

    if (!stats || stats.totalEvents === 0) {
      return 0;
    }

    return Math.round(
      stats.approvedEvents / stats.totalEvents * 100
    );
  });

  activeReservationRate = computed(() => {
    const stats = this.statistics();

    if (!stats || stats.totalReservations === 0) {
      return 0;
    }

    return Math.round(
      stats.activeReservations / stats.totalReservations * 100
    );
  });

  averageReservationValue = computed(() => {
    const stats = this.statistics();

    if (!stats || stats.activeReservations === 0) {
      return 0;
    }

    return Math.round(
      stats.totalRevenue / stats.activeReservations
    );
  });

  ngOnInit(): void {
    this.loadStatistics();
  }

  loadStatistics(): void {

    if (this.loading()) {
      return;
    }

    this.errorMessage.set('');

    const admin = this.currentUser();

    if (!admin || admin.role !== 'admin') {
      this.router.navigate(['/login']);
      return;
    }

    this.loading.set(true);

    this.adminService.getStatistics(admin._id).subscribe({

      next: statistics => {
        this.statistics.set(statistics);
        this.loading.set(false);
      },

      error: err => {
        this.errorMessage.set(
          err.error?.message || 'Failed to load statistics'
        );

        this.loading.set(false);
      }
    });
  }

  getPercentage(value: number, total: number): number {

    if (total === 0) {
      return 0;
    }

    return Math.round(value / total * 100);
  }
}