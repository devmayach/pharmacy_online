package com.pharmacy.commande.service;

import com.pharmacy.commande.entity.Commande;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;

@Service
public class LivraisonService {

    public double calculerFraisLivraison(Commande.ModeLivraison mode) {
        return switch (mode) {
            case STANDARD -> 0.0;
            case EXPRESS -> 30.0;
            case URGENT -> 50.0;
        };
    }

    public LocalDateTime calculerDateLivraisonEstimee(Commande.ModeLivraison mode) {
        LocalDateTime now = LocalDateTime.now();
        
        return switch (mode) {
            case STANDARD -> now.plusDays(4);  // 3-5 jours (moyenne 4)
            case EXPRESS -> now.plusDays(2);    // 1-2 jours (moyenne 2)
            case URGENT -> now.plusHours(4);    // Même jour (4h)
        };
    }

    public String getDelaiLivraison(Commande.ModeLivraison mode) {
        return switch (mode) {
            case STANDARD -> "3-5 jours";
            case EXPRESS -> "1-2 jours";
            case URGENT -> "Même jour (4h)";
        };
    }
}
