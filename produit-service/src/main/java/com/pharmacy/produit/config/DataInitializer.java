package com.pharmacy.produit.config;

import com.pharmacy.produit.entity.Produit;
import com.pharmacy.produit.repository.ProduitRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

import java.time.LocalDate;

@Configuration
public class DataInitializer {

    @Bean
    CommandLineRunner initDatabase(ProduitRepository repository) {
        return args -> {
            // Initialisation idempotente : n'ajoute un produit que s'il n'existe pas déjà
            java.util.function.Consumer<Produit> addIfMissing = p -> {
                if (!repository.existsByNom(p.getNom())) {
                    repository.save(p);
                    System.out.println("+ Produit ajouté : " + p.getNom());
                } else {
                    System.out.println("- Produit déjà présent : " + p.getNom());
                }
            };

            addIfMissing.accept(new Produit(null, "Paracétamol 500mg",
                    "Antalgique et antipyrétique", 5.50, 100,
                    "Antalgiques", "PharmaCorp",
                    LocalDate.now().plusYears(2), false,
                    "paracetamol.jpg", true));

            addIfMissing.accept(new Produit(null, "Ibuprofène 400mg",
                    "Anti-inflammatoire non stéroïdien", 7.20, 80,
                    "Anti-inflammatoires", "MediLab",
                    LocalDate.now().plusYears(1), false,
                    "ibuprofene.jpg", true));

            addIfMissing.accept(new Produit(null, "Amoxicilline 1g",
                    "Antibiotique à large spectre", 12.50, 50,
                    "Antibiotiques", "BioPharma",
                    LocalDate.now().plusMonths(18), true,
                    "amoxicilline.jpg", true));

            addIfMissing.accept(new Produit(null, "Doliprane 1000mg",
                    "Paracétamol pour douleurs modérées", 6.80, 150,
                    "Antalgiques", "Sanofi",
                    LocalDate.now().plusYears(3), false,
                    "doliprane.jpg", true));

            addIfMissing.accept(new Produit(null, "Aspirine 100mg",
                    "Antiagrégant plaquettaire", 4.50, 200,
                    "Cardiovasculaires", "Bayer",
                    LocalDate.now().plusYears(2), false,
                    "aspirine.jpg", true));

            System.out.println("✓ Initialisation idempotente terminée. Total produits : " + repository.count());
        };
    }
}
