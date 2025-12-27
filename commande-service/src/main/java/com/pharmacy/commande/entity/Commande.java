package com.pharmacy.commande.entity;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

@Entity
@Data
@NoArgsConstructor
@AllArgsConstructor
public class Commande {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String numeroCommande;

    @Column(nullable = false)
    private LocalDateTime dateCommande;

    @Column(nullable = false)
    private String clientNom;

    @Column(nullable = false)
    private String clientEmail;

    private String clientTelephone;

    @Column(nullable = false)
    private String adresseLivraison;

    @OneToMany(mappedBy = "commande", cascade = CascadeType.ALL,
            orphanRemoval = true)
    private List<LigneCommande> lignes = new ArrayList<>();

    @Column(nullable = false)
    private Double montantTotal;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private StatutCommande statut;

    private String commentaire;

    @Enumerated(EnumType.STRING)
    private ModeLivraison modeLivraison = ModeLivraison.STANDARD;

    private Double fraisLivraison = 0.0;

    private LocalDateTime dateLivraisonEstimee;

    private String instructionsLivraison;

    public enum StatutCommande {
        EN_ATTENTE,
        CONFIRMEE,
        EN_PREPARATION,
        PRETE_POUR_EXPEDITION,
        EXPEDIEE,
        EN_COURS_DE_LIVRAISON,
        LIVREE,
        ANNULEE
    }

    public enum ModeLivraison {
        STANDARD,   // 3-5 jours - Gratuit
        EXPRESS,    // 1-2 jours - 30 DH
        URGENT      // Même jour - 50 DH
    }
}
