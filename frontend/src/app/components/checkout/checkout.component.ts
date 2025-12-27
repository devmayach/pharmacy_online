import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { CartService, CartItem } from '../../services/cart.service';
import { AuthService, User } from '../../services/auth.service';
import { CommandeService } from '../../services/commande.service';

@Component({
  selector: 'app-checkout',
  templateUrl: './checkout.component.html',
  styleUrls: ['./checkout.component.css']
})
export class CheckoutComponent implements OnInit {
  cartItems: CartItem[] = [];
  currentUser: User | null = null;
  
  // Delivery info
  adresse: string = '';
  ville: string = '';
  codePostal: string = '';
  telephone: string = '';
  notes: string = '';
  instructionsLivraison: string = '';
  
  // Delivery mode
  modeLivraison: string = 'STANDARD';
  fraisLivraison: number = 0;
  dateLivraisonEstimee: Date | null = null;
  
  deliveryOptions = [
    { value: 'STANDARD', label: 'Standard', delai: '3-5 jours', prix: 0 },
    { value: 'EXPRESS', label: 'Express', delai: '1-2 jours', prix: 30 },
    { value: 'URGENT', label: 'Urgent', delai: 'Même jour (4h)', prix: 50 }
  ];
  
  // Payment
  paymentMethod: string = 'cash';
  
  // State
  isProcessing: boolean = false;
  orderSuccess: boolean = false;
  orderId: number | null = null;
  currentStep: number = 1;

  constructor(
    private cartService: CartService,
    private authService: AuthService,
    private commandeService: CommandeService,
    private router: Router
  ) {}

  ngOnInit() {
    this.cartService.cart$.subscribe(items => {
      this.cartItems = items;
      if (items.length === 0 && !this.orderSuccess) {
        this.router.navigate(['/panier']);
      }
    });

    this.authService.currentUser$.subscribe(user => {
      this.currentUser = user;
      if (!user) {
        this.router.navigate(['/login'], { queryParams: { returnUrl: '/checkout' } });
      }
    });

    // Calculer la date estimée initiale
    this.updateDeliveryEstimate();
  }

  onDeliveryModeChange() {
    const selected = this.deliveryOptions.find(opt => opt.value === this.modeLivraison);
    this.fraisLivraison = selected ? selected.prix : 0;
    this.updateDeliveryEstimate();
  }

  updateDeliveryEstimate() {
    const now = new Date();
    const selected = this.deliveryOptions.find(opt => opt.value === this.modeLivraison);
    
    if (this.modeLivraison === 'STANDARD') {
      this.dateLivraisonEstimee = new Date(now.getTime() + 4 * 24 * 60 * 60 * 1000);
    } else if (this.modeLivraison === 'EXPRESS') {
      this.dateLivraisonEstimee = new Date(now.getTime() + 2 * 24 * 60 * 60 * 1000);
    } else if (this.modeLivraison === 'URGENT') {
      this.dateLivraisonEstimee = new Date(now.getTime() + 4 * 60 * 60 * 1000);
    }
  }

  getTotal(): number {
    return this.cartService.getTotal() + this.fraisLivraison;
  }

  getSubtotal(): number {
    return this.cartService.getTotal();
  }

  nextStep() {
    if (this.currentStep < 3) {
      this.currentStep++;
    }
  }

  prevStep() {
    if (this.currentStep > 1) {
      this.currentStep--;
    }
  }

  canProceed(): boolean {
    if (this.currentStep === 1) {
      return this.adresse.trim() !== '' && this.ville.trim() !== '' && this.telephone.trim() !== '';
    }
    return true;
  }

  submitOrder() {
    if (!this.currentUser) return;
    
    this.isProcessing = true;

    const lignes = this.cartItems.map(item => ({
      produitId: item.id,
      quantite: item.quantite
    }));

    const commande = {
      clientNom: `${this.currentUser.prenom} ${this.currentUser.nom}`,
      clientEmail: this.currentUser.email,
      clientTelephone: this.telephone,
      adresseLivraison: `${this.adresse}, ${this.codePostal} ${this.ville}`,
      commentaire: this.notes,
      lignes: lignes,
      modeLivraison: this.modeLivraison,
      instructionsLivraison: this.instructionsLivraison
    };

    this.commandeService.createCommande(commande).subscribe({
      next: (response: any) => {
        this.isProcessing = false;
        this.orderSuccess = true;
        this.orderId = response.id;
        this.cartService.clearCart();
        this.currentStep = 4;
      },
      error: (err) => {
        this.isProcessing = false;
        console.error('Erreur commande:', err);
        alert('Erreur lors de la commande. Veuillez reessayer.');
      }
    });
  }

  goToOrders() {
    this.router.navigate(['/commandes']);
  }

  formatDate(date: Date | null): string {
    if (!date) return '';
    return date.toLocaleDateString('fr-FR', { 
      weekday: 'long', 
      day: 'numeric', 
      month: 'long' 
    });
  }
}
