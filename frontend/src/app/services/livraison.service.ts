import { Injectable } from "@angular/core";
import { ApiService } from "./api.service";
import { Observable } from "rxjs";
import { map, tap, catchError } from "rxjs/operators";
import { Livraison } from "../models/livraison.model";
import { HttpClient } from "@angular/common/http";
import { environment } from "../../environments/environment";
import { throwError } from 'rxjs';

@Injectable({ providedIn: "root" })
export class LivraisonService {
  private basePath = "livraisons";
  private apiUrl = `${environment.apiBase}/livraisons`;
  
  constructor(private api: ApiService, private http: HttpClient) {}
  
  getAll(): Observable<Livraison[]> {
    return this.api.get<any>(this.basePath).pipe(
      map((response) => {
        if (Array.isArray(response)) {
          return response;
        }
        return response._embedded?.livraisons || [];
      })
    );
  }

  getLivraisons(): Observable<Livraison[]> {
    return this.getAll();
  }

  getById(id: number): Observable<Livraison> {
    return this.api.get<Livraison>(`${this.basePath}/${id}`);
  }

  getByCommandeId(commandeId: number): Observable<Livraison> {
    return this.http.get<Livraison>(`${this.apiUrl}/commande/${commandeId}`);
  }

  create(liv: Livraison): Observable<Livraison> {
    return this.api.post<Livraison>(this.basePath, liv);
  }

  updateStatut(id: number, statut: string): Observable<Livraison> {
    const url = `${this.apiUrl}/${id}/statut?statut=${statut}`;
    console.log(`🔄 [LivraisonService] Updating statut: ${url}`);
    
    return this.http.put<Livraison>(url, {}).pipe(
      tap(response => {
        console.log('✅ [LivraisonService] Statut updated successfully:', response);
      }),
      catchError(error => {
        console.error('❌ [LivraisonService] Error updating statut:', error);
        console.error('❌ [LivraisonService] Error details:', {
          status: error.status,
          statusText: error.statusText,
          message: error.message,
          url: url
        });
        return throwError(() => error);
      })
    );
  }
}
