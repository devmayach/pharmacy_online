import { Component, OnInit } from '@angular/core';
import { CommandeService } from '../../services/commande.service';

@Component({
  selector: 'app-admin-commandes',
  templateUrl: './admin-commandes.component.html',
  styleUrls: ['./admin-commandes.component.css']
})
export class AdminCommandesComponent implements OnInit {
  commandes: any[] = [];
  loading = true;
  selectedCommande: any = null;

  statusOptions = [
    { value: 'EN_ATTENTE', label: 'En attente' },
    { value: 'CONFIRMEE', label: 'Confirmée' },
    { value: 'EN_PREPARATION', label: 'En préparation' },
    { value: 'PRETE_POUR_EXPEDITION', label: 'Prête pour expédition' },
    { value: 'EXPEDIEE', label: 'Expédiée' },
    { value: 'EN_COURS_DE_LIVRAISON', label: 'En cours de livraison' },
    { value: 'LIVREE', label: 'Livrée' },
    { value: 'ANNULEE', label: 'Annulée' }
  ];

  constructor(private commandeService: CommandeService) {}

  ngOnInit(): void {
    this.loadCommandes();
  }

  loadCommandes(): void {
    this.commandeService.getCommandes().subscribe({
      next: (data) => {
        this.commandes = data;
        this.loading = false;
      },
      error: (err) => {
        console.error('Erreur chargement commandes:', err);
        this.loading = false;
      }
    });
  }

  changerStatut(commandeId: number, nouveauStatut: string): void {
    if (confirm(`Changer le statut vers "${this.getStatusLabel(nouveauStatut)}" ?`)) {
      this.commandeService.updateStatut(commandeId, nouveauStatut).subscribe({
        next: (updated) => {
          // Update local list
          const index = this.commandes.findIndex(c => c.id === commandeId);
          if (index !== -1) {
            this.commandes[index] = updated;
          }
          alert('Statut mis à jour avec succès !');
        },
        error: (err) => {
          console.error('Erreur mise à jour statut:', err);
          alert('Erreur lors de la mise à jour du statut');
        }
      });
    }
  }

  getStatusLabel(statut: string): string {
    const option = this.statusOptions.find(s => s.value === statut);
    return option ? option.label : statut;
  }

  getStatusClass(statut: string): string {
    const statusMap: { [key: string]: string } = {
      'EN_ATTENTE': 'status-pending',
      'CONFIRMEE': 'status-confirmed',
      'EN_PREPARATION': 'status-preparing',
      'PRETE_POUR_EXPEDITION': 'status-ready',
      'EXPEDIEE': 'status-shipped',
      'EN_COURS_DE_LIVRAISON': 'status-delivering',
      'LIVREE': 'status-delivered',
      'ANNULEE': 'status-cancelled'
    };
    return statusMap[statut] || 'status-pending';
  }

  viewDetails(commande: any): void {
    this.selectedCommande = this.selectedCommande?.id === commande.id ? null : commande;
  }
}
