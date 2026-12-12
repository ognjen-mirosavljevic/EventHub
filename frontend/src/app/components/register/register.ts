import { Component, inject, signal } from '@angular/core';
import { UserService } from '../../services/user-service';
import { Router, RouterLink } from '@angular/router';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';

@Component({
  imports: [ReactiveFormsModule, RouterLink],
  selector: 'app-register',
  styleUrl: './register.css',
  templateUrl: './register.html',
})
export class Register {
  private userService = inject(UserService);
  private router = inject(Router);
  private fb = inject(FormBuilder);
  errorMessage = signal('');

  registerForm = this.fb.nonNullable.group({
    firstname : ['', Validators.required],
    lastname : ['', Validators.required],
    username : ['', Validators.required],
    password : ['', Validators.required],
    confirmPassword : ['', Validators.required]
  });

  register() : void {
    this.errorMessage.set('');
    if (this.registerForm.invalid) {
      this.errorMessage.set('All fields are required');
        return;
    }

    const {firstname, lastname, username, password, confirmPassword} = this.registerForm.getRawValue();

    if (password !== confirmPassword) {
      this.errorMessage.set("Confirm password doesn't match password");
      return;
    }

    this.userService.register(firstname, lastname, username, password).subscribe({
      next : () => this.router.navigate(['/login']),
      error : err => {
        this.errorMessage.set(
          err.error?.message || 'Registration failed'
        )
      }
    });
  }
}
