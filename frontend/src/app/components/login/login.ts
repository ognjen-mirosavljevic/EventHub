import { Component, inject, signal } from '@angular/core';
import { UserService } from '../../services/user-service';
import { Router, RouterLink } from '@angular/router';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';

@Component({
  imports: [ReactiveFormsModule, RouterLink],
  selector: 'app-login',
  styleUrl: './login.css',
  templateUrl: './login.html',
})
export class Login {
  private userService = inject(UserService);
  private router = inject(Router);
  private fb = inject(FormBuilder);

  errorMessage = signal('');

  loginForm = this.fb.nonNullable.group({
    username : ['', Validators.required],
    password : ['', Validators.required]
  });

  login(): void {
    this.errorMessage.set('');

    if (this.loginForm.invalid) {
        this.errorMessage.set('All fields are required');
        return;
    }

    const {username, password} = this.loginForm.getRawValue();

    this.userService.login(username, password).subscribe({
        next: user => {
            switch (user.role) {
                case 'visitor':
                    this.router.navigate(['/visitor/events']);
                    break;
                case 'organizer':
                    this.router.navigate(['/organizer/events']);
                    break;
                case 'admin':
                    this.router.navigate(['/admin/dashboard']);
                    break;
            }
        },
        error: err => {
            this.errorMessage.set(
                err.error?.message || 'Login failed'
            );
        }
    });
  }

}
