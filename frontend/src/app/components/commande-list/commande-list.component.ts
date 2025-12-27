import { Component, OnInit } from "@angular/core";
import { Commande } from "../../models/commande.model";
import { CommandeService } from "../../services/commande.service";
import { AuthService } from "../../services/auth.service";

@Component({
  selector: "app-commande-list",
  templateUrl: "./commande-list.component.html",
  styleUrls: ["./commande-list.component.css"],
})
export class CommandeListComponent implements OnInit {
  commandes: Commande[] = [];
  loading = false;

  constructor(
    private commandeService: CommandeService,
    private authService: AuthService
  ) {}

  ngOnInit(): void {
    this.load();
  }

  load() {
    this.loading = true;
    const currentUser = this.authService.getCurrentUser();
    console.log('🔍 [CommandeList] Utilisateur connecté:', currentUser);
    
    if (currentUser && currentUser.email) {
      console.log('📧 [CommandeList] Recherche des commandes pour:', currentUser.email);
      // Charger uniquement les commandes de l'utilisateur connecté
      this.commandeService.getByClientEmail(currentUser.email).subscribe({
        next: (data) => {
          console.log('✅ [CommandeList] Commandes reçues:', data);
          console.log('📊 [CommandeList] Nombre de commandes:', data?.length || 0);
          this.commandes = data || [];
          this.loading = false;
          
          if (this.commandes.length === 0) {
            console.log('⚠️ [CommandeList] Aucune commande trouvée pour cet utilisateur');
          }
        },
        error: (err) => {
          console.error('❌ [CommandeList] Erreur lors de la récupération des commandes:', err);
          console.error('❌ [CommandeList] Détails:', err.message, err.status);
          this.commandes = [];
          this.loading = false;
        },
      });
    } else {
      console.log('⚠️ [CommandeList] Aucun utilisateur connecté');
      // Pas d'utilisateur connecté
      this.commandes = [];
      this.loading = false;
    }
  }

  getStatusLabel(statut: string): string {
    const labels: { [key: string]: string } = {
      'EN_ATTENTE': 'En attente',
      'CONFIRMEE': 'Confirmée',
      'EN_PREPARATION': 'En préparation',
      'PRETE_POUR_EXPEDITION': 'Prête pour expédition',
      'EXPEDIEE': 'Expédiée',
      'EN_COURS_DE_LIVRAISON': 'En cours de livraison',
      'LIVREE': 'Livrée',
      'ANNULEE': 'Annulée'
    };
    return labels[statut] || statut;
  }

  getStatusClass(statut: string): string {
    const classes: { [key: string]: string } = {
      'EN_ATTENTE': 'status-pending',
      'CONFIRMEE': 'status-confirmed',
      'EN_PREPARATION': 'status-preparing',
      'PRETE_POUR_EXPEDITION': 'status-ready',
      'EXPEDIEE': 'status-shipped',
      'EN_COURS_DE_LIVRAISON': 'status-delivering',
      'LIVREE': 'status-delivered',
      'ANNULEE': 'status-cancelled'
    };
    return classes[statut] || 'status-pending';
  }

  getStatusIcon(statut: string): string {
    const icons: { [key: string]: string } = {
      'EN_ATTENTE': '⏳',
      'CONFIRMEE': '✓',
      'EN_PREPARATION': '��',
      'PRETE_POUR_EXPEDITION': '📋',
      'EXPEDIEE': '🚚',
      'EN_COURS_DE_LIVRAISON': '🚚',
      'LIVREE': '✓',
      'ANNULEE': '✕'
    };
    return icons[statut] || '⏳';
  }

  getStatusProgress(statut: string): number {
    const progress: { [key: string]: number } = {
      'EN_ATTENTE': 10,
      'CONFIRMEE': 25,
      'EN_PREPARATION': 40,
      'PRETE_POUR_EXPEDITION': 60,
      'EXPEDIEE': 75,
      'EN_COURS_DE_LIVRAISON': 90,
      'LIVREE': 100,
      'ANNULEE': 0
    };
    return progress[statut] || 10;
  }
}
