import { Component, inject } from '@angular/core';
import { UserService } from '../../services/user-service';
import { Router, RouterLink, RouterLinkActive } from '@angular/router';

@Component({
  imports: [RouterLink, RouterLinkActive],
  selector: 'app-navbar',
  styleUrl: './navbar.css',
  templateUrl: './navbar.html',
})
export class Navbar {
  private userService = inject(UserService);
  private router = inject(Router);

  readonly currentUser = this.userService.currentUser;

  logout() : void {
    this.userService.logout();
    this.router.navigate(['/login']);
  }

}
