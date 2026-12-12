import { HttpClient } from '@angular/common/http';
import { inject, Service, signal } from '@angular/core';
import { User, UserRole } from '../models/user';
import { Observable, tap } from 'rxjs';

@Service()
export class UserService {
    private loadCurrentUser(): User | null {
        const storedUser = localStorage.getItem('currentUser');

        if (!storedUser) {
            return null;
        }

        try {
            return JSON.parse(storedUser) as User;
        } catch {
            localStorage.removeItem('currentUser');
            return null;
        }
    }
    private http = inject(HttpClient);
    private url = 'http://localhost:4000/users';

    private _currentUser = signal<User | null>(
        this.loadCurrentUser()
    );
    readonly currentUser = this._currentUser.asReadonly();

    private _allUsers = signal<User[]>([]);
    readonly allUsers = this._allUsers.asReadonly();

    setCurrentUser(user: User): void {
        this._currentUser.set(user);

        localStorage.setItem(
            'currentUser',
            JSON.stringify(user)
        );
    }

    logout() : void {
        this._currentUser.set(null);
        localStorage.removeItem('currentUser');
    }

    login(
        username : string,
        password : string
    ) : Observable<User> {
        return this.http.post<User>(`${this.url}/login`, {username, password}).pipe(
            tap(user => this.setCurrentUser(user))
        );
    }

    register(
        firstname : string,
        lastname : string,
        username : string,
        password : string
    ) : Observable<{message : string}> {
        return this.http.post<{message : string}>(`${this.url}/register`, {firstname, lastname, username, password});
    }

    getAllUsers() : void {
        this.http.get<User[]>(`${this.url}`).subscribe({
            next : users => this._allUsers.set(users),
            error : err => console.log(err)
        });
    }

    changeRole(
        id : string,
        role : UserRole
    ) : Observable<User> {
        return this.http.patch<User>(`${this.url}/${id}/role`, {role});
    }

    blockUser(
        id : string,
        blocked : boolean
    ) : Observable<User> {
        return this.http.patch<User>(`${this.url}/${id}/blocked`, {blocked});
    }
}
