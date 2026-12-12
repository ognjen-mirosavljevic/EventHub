import {
  Component,
  computed,
  inject,
  OnInit,
  signal
} from '@angular/core';

import { Router } from '@angular/router';
import { UserService } from '../../../services/user-service';
import { User, UserRole } from '../../../models/user';

@Component({
  imports: [],
  selector: 'app-admin-users',
  styleUrl: './admin-user.css',
  templateUrl: './admin-user.html',
})
export class AdminUsers implements OnInit {

  private userService = inject(UserService);
  private router = inject(Router);

  readonly users = this.userService.allUsers;
  readonly currentUser = this.userService.currentUser;

  errorMessage = signal('');
  successMessage = signal('');

  search = signal('');
  selectedRole = signal<UserRole | ''>('');

  selectedStatus = signal<'' | 'active' | 'blocked'>('');

  totalUsers = computed(() => this.users().length);

  totalVisitors = computed(() =>
    this.users().filter(user => user.role === 'visitor').length
  );

  totalOrganizers = computed(() =>
    this.users().filter(user => user.role === 'organizer').length
  );

  totalAdmins = computed(() =>
    this.users().filter(user => user.role === 'admin').length
  );

  blockedUsers = computed(() =>
    this.users().filter(user => user.blocked).length
  );

  filteredUsers = computed(() => {

    const search = this.search().trim().toLowerCase();
    const role = this.selectedRole();
    const status = this.selectedStatus();

    return this.users().filter(user => {

      const fullName =
        `${user.firstname} ${user.lastname}`.toLowerCase();

      const matchesSearch =
        fullName.includes(search) ||
        user.username.toLowerCase().includes(search);

      const matchesRole =
        !role || user.role === role;

      const matchesStatus =
        !status ||
        (status === 'blocked' && user.blocked === true) ||
        (status === 'active' && !user.blocked);

      return matchesSearch &&
             matchesRole &&
             matchesStatus;
    });
  });

  ngOnInit(): void {
    this.loadUsers();
  }

  loadUsers(): void {
    const admin = this.currentUser();

    if (!admin || admin.role !== 'admin') {
      this.router.navigate(['/login']);
      return;
    }

    this.userService.getAllUsers();
  }

  resetFilters(): void {
    this.search.set('');
    this.selectedRole.set('');
    this.selectedStatus.set('');
  }

  changeRole(user: User, role: UserRole): void {
    this.errorMessage.set('');
    this.successMessage.set('');

    const admin = this.currentUser();

    if (!admin || admin.role !== 'admin') {
      this.errorMessage.set('Invalid administrator');
      return;
    }

    if (user._id === admin._id) {
      this.errorMessage.set('You cannot change your own role');
      this.loadUsers();
      return;
    }

    if (user.role === role) {
      return;
    }

    this.userService.changeRole(user._id, role).subscribe({
      next: () => {
        this.successMessage.set('User role successfully updated');
        this.loadUsers();
      },
      error: err => {
        this.errorMessage.set(
          err.error?.message || 'Failed to update user role'
        );

        this.loadUsers();
      }
    });
  }

  toggleBlocked(user: User): void {
    this.errorMessage.set('');
    this.successMessage.set('');

    const admin = this.currentUser();

    if (!admin || admin.role !== 'admin') {
      this.errorMessage.set('Invalid administrator');
      return;
    }

    if (user._id === admin._id) {
      this.errorMessage.set('You cannot block your own account');
      return;
    }

    const blocked = !user.blocked;

    this.userService.blockUser(user._id, blocked).subscribe({
      next: () => {
        this.successMessage.set(
          blocked
            ? 'User successfully blocked'
            : 'User successfully unblocked'
        );

        this.loadUsers();
      },
      error: err => {
        this.errorMessage.set(
          err.error?.message || 'Failed to update user status'
        );
      }
    });
  }
}