import { HttpClient, HttpParams } from '@angular/common/http';
import { inject, Service } from '@angular/core';
import { Observable } from 'rxjs';
import { Statistics } from '../models/statistics';

@Service()
export class AdminService {

  private http = inject(HttpClient);

  private url = 'http://localhost:4000/admin';

  getStatistics(adminId: string): Observable<Statistics> {

    const params = new HttpParams()
      .set('adminId', adminId);

    return this.http.get<Statistics>(
      `${this.url}/statistics`,
      { params }
    );
  }
}