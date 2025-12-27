import { Injectable } from "@angular/core";
import { ApiService } from "./api.service";
import { Observable } from "rxjs";
import { map } from "rxjs/operators";
import { Commande } from "../models/commande.model";
import { HttpClient } from "@angular/common/http";
import { environment } from "../../environments/environment";

@Injectable({ providedIn: "root" })
export class CommandeService {
  private basePath = "commandes";
  private apiUrl = `${environment.apiBase}/commandes`;
  
  constructor(private api: ApiService, private http: HttpClient) {}

  getAll(): Observable<Commande[]> {
    return this.api.get<any>(this.basePath).pipe(
      map((response) => {
        if (Array.isArray(response)) {
          return response;
        }
        return response._embedded?.commandes || [];
      })
    );
  }

  getCommandes(): Observable<Commande[]> {
    return this.getAll();
  }

  getById(id: number): Observable<Commande> {
    return this.api.get<Commande>(`${this.basePath}/${id}`);
  }

  getByClientEmail(email: string): Observable<Commande[]> {
    return this.http.get<Commande[]>(`${this.apiUrl}/client/${email}`);
  }

  create(cmd: Commande): Observable<Commande> {
    return this.api.post<Commande>(this.basePath, cmd);
  }

  createCommande(cmd: any): Observable<Commande> {
    return this.api.post<Commande>(this.basePath, cmd);
  }

  updateStatut(id: number, statut: string): Observable<Commande> {
    return this.http.put<Commande>(`${this.apiUrl}/${id}/statut?statut=${statut}`, {});
  }

  getCommande(id: number): Observable<Commande> {
    return this.http.get<Commande>(`${this.apiUrl}/${id}`);
  }
}
