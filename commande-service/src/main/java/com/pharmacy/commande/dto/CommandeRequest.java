package com.pharmacy.commande.dto;

import com.pharmacy.commande.entity.Commande;
import lombok.Data;
import java.util.List;

@Data
public class CommandeRequest {
    private String clientNom;
    private String clientEmail;
    private String clientTelephone;
    private String adresseLivraison;
    private String commentaire;
    private List<LigneCommandeRequest> lignes;
    private Commande.ModeLivraison modeLivraison = Commande.ModeLivraison.STANDARD;
    private String instructionsLivraison;
}
