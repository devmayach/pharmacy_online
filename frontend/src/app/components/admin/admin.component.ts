import { Component, OnInit, OnDestroy } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService, User } from '../../services/auth.service';
import { ProduitService } from '../../services/produit.service';
import { CommandeService } from '../../services/commande.service';
import { LivraisonService } from '../../services/livraison.service';
import { interval, Subscription } from 'rxjs';

interface Produit {
  id?: number;
  nom: string;
  description: string;
  prix: number;
  stock: number;
  categorie: string;
  laboratoire: string;
  prescriptionRequise: boolean;
  disponible: boolean;
  imageUrl?: string;
}

interface Commande {
  id: number;
  numeroCommande: string;
  dateCommande: string;
  clientNom: string;
  clientEmail: string;
  clientTelephone?: string;
  adresseLivraison: string;
  lignes: LigneCommande[];
  montantTotal: number;
  statut: string;
  commentaire?: string;
}

interface LigneCommande {
  id: number;
  produitId: number;
  produitNom: string;
  quantite: number;
  prixUnitaire: number;
  sousTotal: number;
}

interface Livraison {
  id: number;
  numeroSuivi: string;
  commandeId: number;
  numeroCommande: string;
  adresse: string;
  ville?: string;
  codePostal?: string;
  pays?: string;
  latitude?: number;
  longitude?: number;
  dateCreation: string;
  dateExpedition?: string;
  dateLivraisonPrevue: string;
  dateLivraisonReelle?: string;
  statut: string;
  livreur?: string;
  telephoneLivreur?: string;
  commentaire?: string;
  fraisLivraison: number;
}

@Component({
  selector: 'app-admin',
  templateUrl: './admin.component.html',
  styleUrls: ['./admin.component.css']
})
export class AdminComponent implements OnInit, OnDestroy {
  currentUser: User | null = null;
  activeTab: string = 'dashboard';
  refreshSubscription?: Subscription;
  
  // Stats
  stats = {
    totalProduits: 0,
    totalCommandes: 0,
    totalLivraisons: 0,
    commandesEnAttente: 0,
    commandesConfirmees: 0,
    commandesEnPreparation: 0,
    commandesExpediees: 0,
    commandesLivrees: 0,
    commandesAnnulees: 0,
    livraisonsEnCours: 0,
    livraisonsTerminees: 0,
    chiffreAffaires: 0,
    chiffreAffairesMois: 0,
    produitsRupture: 0,
    produitsStockFaible: 0
  };

  // Data
  produits: Produit[] = [];
  commandes: Commande[] = [];
  livraisons: Livraison[] = [];
  
  // Filtered data
  filteredProduits: Produit[] = [];
  filteredCommandes: Commande[] = [];

  // Search & filters
  searchProduit: string = '';
  filterCategorie: string = '';
  searchCommande: string = '';
  filterStatutCommande: string = '';

  // Forms
  showProductForm = false;
  editingProduct: Produit | null = null;
  productForm: Produit = {
    nom: '',
    description: '',
    prix: 0,
    stock: 0,
    categorie: '',
    laboratoire: '',
    prescriptionRequise: false,
    disponible: true,
    imageUrl: ''
  };

  // Order detail modal
  showOrderDetail = false;
  selectedCommande: Commande | null = null;

  // Delete confirmation
  showDeleteConfirm = false;
  productToDelete: Produit | null = null;

  // Notifications
  notification: { type: string; message: string } | null = null;

  categories = [
    'Medicaments',
    'Vitamines',
    'Soins',
    'Hygiene',
    'Bebe',
    'Beaute',
    'Douleur',
    'Antibiotiques',
    'Dermatologie',
    'Ophtalmologie'
  ];

  laboratoires = [
    'Sanofi',
    'Pfizer',
    'Bayer',
    'Novartis',
    'Roche',
    'Johnson & Johnson',
    'Cooper',
    'Pierre Fabre',
    'Bioderma',
    'La Roche-Posay'
  ];

  constructor(
    private authService: AuthService,
    private produitService: ProduitService,
    private commandeService: CommandeService,
    private livraisonService: LivraisonService,
    private router: Router
  ) {}

  ngOnInit() {
    this.authService.currentUser$.subscribe(user => {
      this.currentUser = user;
      if (!user || user.role !== 'ADMIN') {
        this.router.navigate(['/']);
      }
    });
    this.loadData();
    
    // Auto-refresh every 30 seconds
    this.refreshSubscription = interval(30000).subscribe(() => {
      this.loadData();
    });
  }

  ngOnDestroy() {
    if (this.refreshSubscription) {
      this.refreshSubscription.unsubscribe();
    }
  }

  loadData() {
    this.loadProduits();
    this.loadCommandes();
    this.loadLivraisons();
  }

  loadProduits() {
    this.produitService.getProduits().subscribe({
      next: (data: any) => {
        this.produits = data;
        this.filteredProduits = [...this.produits];
        this.updateProduitsStats();
        this.applyProduitsFilter();
      },
      error: (err) => console.error('Erreur chargement produits:', err)
    });
  }

  loadCommandes() {
    this.commandeService.getCommandes().subscribe({
      next: (data: any) => {
        this.commandes = data;
        this.filteredCommandes = [...this.commandes];
        this.updateCommandesStats();
        this.applyCommandesFilter();
      },
      error: (err) => console.error('Erreur chargement commandes:', err)
    });
  }

  loadLivraisons() {
    this.livraisonService.getLivraisons().subscribe({
      next: (data: any) => {
        this.livraisons = data;
        this.updateLivraisonsStats();
      },
      error: (err) => console.error('Erreur chargement livraisons:', err)
    });
  }

  updateProduitsStats() {
    this.stats.totalProduits = this.produits.length;
    this.stats.produitsRupture = this.produits.filter(p => p.stock === 0).length;
    this.stats.produitsStockFaible = this.produits.filter(p => p.stock > 0 && p.stock <= 10).length;
  }

  updateCommandesStats() {
    this.stats.totalCommandes = this.commandes.length;
    this.stats.commandesEnAttente = this.commandes.filter(c => c.statut === 'EN_ATTENTE').length;
    this.stats.commandesConfirmees = this.commandes.filter(c => c.statut === 'CONFIRMEE').length;
    this.stats.commandesEnPreparation = this.commandes.filter(c => c.statut === 'EN_PREPARATION').length;
    this.stats.commandesExpediees = this.commandes.filter(c => c.statut === 'EXPEDIEE').length;
    this.stats.commandesLivrees = this.commandes.filter(c => c.statut === 'LIVREE').length;
    this.stats.commandesAnnulees = this.commandes.filter(c => c.statut === 'ANNULEE').length;
    
    // Chiffre d'affaires total (commandes livrées)
    this.stats.chiffreAffaires = this.commandes
      .filter(c => c.statut === 'LIVREE')
      .reduce((sum, c) => sum + (c.montantTotal || 0), 0);
    
    // Chiffre d'affaires du mois
    const now = new Date();
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    this.stats.chiffreAffairesMois = this.commandes
      .filter(c => {
        const dateCommande = new Date(c.dateCommande);
        return c.statut === 'LIVREE' && dateCommande >= startOfMonth;
      })
      .reduce((sum, c) => sum + (c.montantTotal || 0), 0);
  }

  updateLivraisonsStats() {
    this.stats.totalLivraisons = this.livraisons.length;
    this.stats.livraisonsEnCours = this.livraisons.filter(l => l.statut === 'EN_COURS').length;
    this.stats.livraisonsTerminees = this.livraisons.filter(l => l.statut === 'TERMINEE').length;
  }

  setActiveTab(tab: string) {
    this.activeTab = tab;
  }

  // ===== PRODUCTS MANAGEMENT =====
  applyProduitsFilter() {
    this.filteredProduits = this.produits.filter(p => {
      const matchSearch = !this.searchProduit || 
        p.nom.toLowerCase().includes(this.searchProduit.toLowerCase()) ||
        (p.laboratoire && p.laboratoire.toLowerCase().includes(this.searchProduit.toLowerCase()));
      const matchCategorie = !this.filterCategorie || p.categorie === this.filterCategorie;
      return matchSearch && matchCategorie;
    });
  }

  openProductForm(product?: Produit) {
    if (product) {
      this.editingProduct = product;
      this.productForm = { ...product };
    } else {
      this.editingProduct = null;
      this.productForm = {
        nom: '',
        description: '',
        prix: 0,
        stock: 0,
        categorie: '',
        laboratoire: '',
        prescriptionRequise: false,
        disponible: true,
        imageUrl: ''
      };
    }
    this.showProductForm = true;
  }

  closeProductForm() {
    this.showProductForm = false;
    this.editingProduct = null;
  }

  saveProduct() {
    if (!this.productForm.nom || !this.productForm.prix) {
      this.showNotification('error', 'Veuillez remplir les champs obligatoires');
      return;
    }

    const productData = {
      ...this.productForm,
      disponible: this.productForm.stock > 0
    };

    if (this.editingProduct && this.editingProduct.id) {
      this.produitService.updateProduit(this.editingProduct.id, productData).subscribe({
        next: () => {
          this.showNotification('success', 'Produit modifié avec succès');
          this.loadProduits();
          this.closeProductForm();
        },
        error: (err) => {
          this.showNotification('error', 'Erreur lors de la modification');
          console.error(err);
        }
      });
    } else {
      this.produitService.createProduit(productData).subscribe({
        next: () => {
          this.showNotification('success', 'Produit ajouté avec succès');
          this.loadProduits();
          this.closeProductForm();
        },
        error: (err) => {
          this.showNotification('error', 'Erreur lors de l\'ajout');
          console.error(err);
        }
      });
    }
  }

  confirmDeleteProduct(product: Produit) {
    this.productToDelete = product;
    this.showDeleteConfirm = true;
  }

  cancelDelete() {
    this.productToDelete = null;
    this.showDeleteConfirm = false;
  }

  deleteProduct() {
    if (this.productToDelete && this.productToDelete.id) {
      this.produitService.deleteProduit(this.productToDelete.id).subscribe({
        next: () => {
          this.showNotification('success', 'Produit supprimé avec succès');
          this.loadProduits();
          this.cancelDelete();
        },
        error: (err) => {
          this.showNotification('error', 'Erreur lors de la suppression');
          console.error(err);
        }
      });
    }
  }

  // ===== ORDERS MANAGEMENT =====
  applyCommandesFilter() {
    this.filteredCommandes = this.commandes.filter(c => {
      const matchSearch = !this.searchCommande ||
        c.numeroCommande.toLowerCase().includes(this.searchCommande.toLowerCase()) ||
        c.clientNom.toLowerCase().includes(this.searchCommande.toLowerCase()) ||
        c.clientEmail.toLowerCase().includes(this.searchCommande.toLowerCase());
      const matchStatut = !this.filterStatutCommande || c.statut === this.filterStatutCommande;
      return matchSearch && matchStatut;
    });
  }

  viewOrderDetail(commande: Commande) {
    this.selectedCommande = commande;
    this.showOrderDetail = true;
  }

  closeOrderDetail() {
    this.selectedCommande = null;
    this.showOrderDetail = false;
  }

  updateOrderStatus(commande: Commande, newStatus: string) {
    this.commandeService.updateStatut(commande.id, newStatus).subscribe({
      next: () => {
        this.showNotification('success', `Commande #${commande.numeroCommande} mise à jour`);
        this.loadCommandes();
      },
      error: (err) => {
        this.showNotification('error', 'Erreur lors de la mise à jour');
        console.error(err);
      }
    });
  }

  // ===== DELIVERIES MANAGEMENT =====
  updateDeliveryStatus(livraison: Livraison, newStatus: string) {
    this.livraisonService.updateStatut(livraison.id, newStatus).subscribe({
      next: () => {
        this.showNotification('success', `Livraison #${livraison.id} mise à jour`);
        this.loadLivraisons();
      },
      error: (err) => {
        this.showNotification('error', 'Erreur lors de la mise à jour');
        console.error(err);
      }
    });
  }

  // ===== HELPERS =====
  showNotification(type: string, message: string) {
    this.notification = { type, message };
    setTimeout(() => {
      this.notification = null;
    }, 4000);
  }

  getStatusClass(status: string): string {
    const classes: {[key: string]: string} = {
      'EN_ATTENTE': 'status-pending',
      'CONFIRMEE': 'status-confirmed',
      'EN_PREPARATION': 'status-preparing',
      'EXPEDIEE': 'status-shipped',
      'LIVREE': 'status-delivered',
      'ANNULEE': 'status-cancelled',
      'EN_COURS': 'status-progress',
      'TERMINEE': 'status-completed'
    };
    return classes[status] || '';
  }

  getStatusLabel(status: string): string {
    const labels: {[key: string]: string} = {
      'EN_ATTENTE': 'En attente',
      'CONFIRMEE': 'Confirmée',
      'EN_PREPARATION': 'En préparation',
      'EXPEDIEE': 'Expédiée',
      'LIVREE': 'Livrée',
      'ANNULEE': 'Annulée',
      'EN_COURS': 'En cours',
      'TERMINEE': 'Terminée'
    };
    return labels[status] || status;
  }

  getStockStatus(stock: number): string {
    if (stock === 0) return 'rupture';
    if (stock <= 10) return 'faible';
    return 'ok';
  }

  getStockLabel(stock: number): string {
    if (stock === 0) return 'Rupture';
    if (stock <= 10) return 'Stock faible';
    return `${stock} unités`;
  }

  // Get recent orders (last 5)
  getRecentOrders(): Commande[] {
    return [...this.commandes]
      .sort((a, b) => new Date(b.dateCommande).getTime() - new Date(a.dateCommande).getTime())
      .slice(0, 5);
  }

  // Get pending orders
  getPendingOrders(): Commande[] {
    return this.commandes.filter(c => c.statut === 'EN_ATTENTE' || c.statut === 'CONFIRMEE');
  }

  // Get low stock products
  getLowStockProducts(): Produit[] {
    return this.produits
      .filter(p => p.stock <= 10)
      .sort((a, b) => a.stock - b.stock)
      .slice(0, 5);
  }

  // Category stats for dashboard
  getCategoryStats(): { categorie: string; count: number; value: number }[] {
    const stats: { [key: string]: { count: number; value: number } } = {};
    
    this.produits.forEach(p => {
      const cat = p.categorie || 'Autre';
      if (!stats[cat]) {
        stats[cat] = { count: 0, value: 0 };
      }
      stats[cat].count++;
      stats[cat].value += p.prix * p.stock;
    });

    return Object.entries(stats)
      .map(([categorie, data]) => ({ categorie, ...data }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 5);
  }
}
