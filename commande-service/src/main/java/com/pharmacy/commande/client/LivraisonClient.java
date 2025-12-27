package com.pharmacy.commande.client;

import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;

@FeignClient(name = "livraison-service")
public interface LivraisonClient {
    
    @PostMapping("/api/livraisons")
    LivraisonResponse creerLivraison(@RequestBody LivraisonRequest request);
}
