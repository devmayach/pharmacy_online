import { Component, OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { CommandeService } from '../../services/commande.service';

@Component({
  selector: 'app-commande-tracking',
  templateUrl: './commande-tracking.component.html',
  styleUrls: ['./commande-tracking.component.css']
})
export class CommandeTrackingComponent implements OnInit {
  commande: any = null;
  loading = true;
  error = false;

  constructor(
    private route: ActivatedRoute,
    private commandeService: CommandeService
  ) {}

  ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.loadCommande(+id);
    }
  }

  loadCommande(id: number): void {
    this.commandeService.getCommande(id).subscribe({
      next: (data) => {
        this.commande = data;
        this.loading = false;
      },
      error: (err) => {
        console.error('Erreur chargement commande:', err);
        this.error = true;
        this.loading = false;
      }
    });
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

  getStatusProgress(statut: string): number {
    const progressMap: { [key: string]: number } = {
      'EN_ATTENTE': 10,
      'CONFIRMEE': 25,
      'EN_PREPARATION': 40,
      'PRETE_POUR_EXPEDITION': 60,
      'EXPEDIEE': 75,
      'EN_COURS_DE_LIVRAISON': 90,
      'LIVREE': 100,
      'ANNULEE': 0
    };
    return progressMap[statut] || 0;
  }

  getDetailedTimeline(): Array<{label: string, completed: boolean, icon: string}> {
    const progress = this.getStatusProgress(this.commande?.statut);
    return [
      { label: 'Commande reçue', completed: progress >= 10, icon: '📋' },
      { label: 'Confirmée', completed: progress >= 25, icon: '✓' },
      { label: 'En préparation', completed: progress >= 40, icon: '📦' },
      { label: 'Prête pour expédition', completed: progress >= 60, icon: '📋' },
      { label: 'Expédiée', completed: progress >= 75, icon: '🚚' },
      { label: 'En livraison', completed: progress >= 90, icon: '🚚' },
      { label: 'Livrée', completed: progress === 100, icon: '✓' }
    ];
  }
}
