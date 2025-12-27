package com.pharmacy.commande.client;

public class LivraisonRequest {
    private Long commandeId;
    private String numeroCommande;
    private String clientNom;
    private String clientEmail;
    private String clientTelephone;
    private String adresse;
    private String modeLivraison;

    // Constructors
    public LivraisonRequest() {}

    public LivraisonRequest(Long commandeId, String numeroCommande, String clientNom, 
                           String clientEmail, String clientTelephone, String adresse, 
                           String modeLivraison) {
        this.commandeId = commandeId;
        this.numeroCommande = numeroCommande;
        this.clientNom = clientNom;
        this.clientEmail = clientEmail;
        this.clientTelephone = clientTelephone;
        this.adresse = adresse;
        this.modeLivraison = modeLivraison;
    }

    // Getters and Setters
    public Long getCommandeId() {
        return commandeId;
    }

    public void setCommandeId(Long commandeId) {
        this.commandeId = commandeId;
    }

    public String getNumeroCommande() {
        return numeroCommande;
    }

    public void setNumeroCommande(String numeroCommande) {
        this.numeroCommande = numeroCommande;
    }

    public String getClientNom() {
        return clientNom;
    }

    public void setClientNom(String clientNom) {
        this.clientNom = clientNom;
    }

    public String getClientEmail() {
        return clientEmail;
    }

    public void setClientEmail(String clientEmail) {
        this.clientEmail = clientEmail;
    }

    public String getClientTelephone() {
        return clientTelephone;
    }

    public void setClientTelephone(String clientTelephone) {
        this.clientTelephone = clientTelephone;
    }

    public String getAdresse() {
        return adresse;
    }

    public void setAdresse(String adresse) {
        this.adresse = adresse;
    }

    public String getModeLivraison() {
        return modeLivraison;
    }

    public void setModeLivraison(String modeLivraison) {
        this.modeLivraison = modeLivraison;
    }
}
