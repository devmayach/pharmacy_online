package com.pharmacy.produit.repository;

import com.pharmacy.produit.entity.Produit;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.rest.core.annotation.RepositoryRestResource;
import org.springframework.data.rest.core.annotation.RestResource;

import java.util.List;

@RepositoryRestResource(path = "produits")
public interface ProduitRepository extends JpaRepository<Produit, Long> {

    @RestResource(path = "by-categorie")
    List<Produit> findByCategorie(String categorie);

    @RestResource(path = "disponibles")
    List<Produit> findByDisponibleTrue();

    @RestResource(path = "search")
    List<Produit> findByNomContainingIgnoreCase(String nom);

    // Vérifie si un produit existe déjà par son nom (utilisé pour l'initialisation idempotente)
    boolean existsByNom(String nom);

    @RestResource(path = "stock-faible")
    List<Produit> findByStockLessThan(Integer stock);
}

