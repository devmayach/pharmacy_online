package com.pharmacy.commande.service;

import com.pharmacy.commande.entity.Commande;
import com.pharmacy.commande.entity.LigneCommande;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.mail.javamail.MimeMessageHelper;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Service;

import jakarta.mail.MessagingException;
import jakarta.mail.internet.MimeMessage;
import java.text.NumberFormat;
import java.time.format.DateTimeFormatter;
import java.util.Locale;

@Service
public class EmailService {

    @Autowired
    private JavaMailSender mailSender;

    @Value("${spring.mail.username:noreply@pharmacy.com}")
    private String fromEmail;

    @Async
    public void envoyerConfirmationCommande(Commande commande) {
        try {
            MimeMessage message = mailSender.createMimeMessage();
            MimeMessageHelper helper = new MimeMessageHelper(message, true, "UTF-8");

            helper.setFrom(fromEmail);
            helper.setTo(commande.getClientEmail());
            helper.setSubject("Confirmation de votre commande #" + commande.getNumeroCommande());
            helper.setText(construireEmailHtml(commande), true);

            mailSender.send(message);
            System.out.println("Email de confirmation envoyé à: " + commande.getClientEmail());
        } catch (MessagingException e) {
            System.err.println("Erreur lors de l'envoi de l'email: " + e.getMessage());
        }
    }

    @Async
    public void envoyerEmailExpedition(Commande commande) {
        try {
            MimeMessage message = mailSender.createMimeMessage();
            MimeMessageHelper helper = new MimeMessageHelper(message, true, "UTF-8");

            helper.setFrom(fromEmail);
            helper.setTo(commande.getClientEmail());
            helper.setSubject("Votre commande #" + commande.getNumeroCommande() + " a été expédiée");
            helper.setText(construireEmailExpeditionHtml(commande), true);

            mailSender.send(message);
            System.out.println("Email d'expédition envoyé à: " + commande.getClientEmail());
        } catch (MessagingException e) {
            System.err.println("Erreur lors de l'envoi de l'email: " + e.getMessage());
        }
    }

    @Async
    public void envoyerEmailLivraison(Commande commande) {
        try {
            MimeMessage message = mailSender.createMimeMessage();
            MimeMessageHelper helper = new MimeMessageHelper(message, true, "UTF-8");

            helper.setFrom(fromEmail);
            helper.setTo(commande.getClientEmail());
            helper.setSubject("Votre commande #" + commande.getNumeroCommande() + " a été livrée");
            helper.setText(construireEmailLivraisonHtml(commande), true);

            mailSender.send(message);
            System.out.println("Email de livraison envoyé à: " + commande.getClientEmail());
        } catch (MessagingException e) {
            System.err.println("Erreur lors de l'envoi de l'email: " + e.getMessage());
        }
    }

    private String construireEmailHtml(Commande commande) {
        DateTimeFormatter dateFormat = DateTimeFormatter.ofPattern("dd/MM/yyyy à HH:mm");
        StringBuilder lignesHtml = new StringBuilder();
        
        for (LigneCommande ligne : commande.getLignes()) {
            lignesHtml.append("<tr>");
            lignesHtml.append("<td style=\"padding: 12px; border-bottom: 1px solid #eee;\">").append(ligne.getProduitNom()).append("</td>");
            lignesHtml.append("<td style=\"padding: 12px; border-bottom: 1px solid #eee; text-align: center;\">").append(ligne.getQuantite()).append("</td>");
            lignesHtml.append("<td style=\"padding: 12px; border-bottom: 1px solid #eee; text-align: right;\">").append(String.format("%.2f", ligne.getPrixUnitaire())).append(" DH</td>");
            lignesHtml.append("<td style=\"padding: 12px; border-bottom: 1px solid #eee; text-align: right;\">").append(String.format("%.2f", ligne.getSousTotal())).append(" DH</td>");
            lignesHtml.append("</tr>");
        }

        String html = "<!DOCTYPE html>" +
            "<html><head><meta charset=\"UTF-8\"><style>" +
            "body { font-family: 'Segoe UI', Arial, sans-serif; line-height: 1.6; color: #333; }" +
            ".container { max-width: 600px; margin: 0 auto; padding: 20px; }" +
            ".header { background: linear-gradient(135deg, #1a5744 0%, #2d7a5f 100%); color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }" +
            ".header h1 { margin: 0; font-size: 24px; }" +
            ".content { background: #fff; padding: 30px; border: 1px solid #e0e0e0; }" +
            ".order-info { background: #f8f9fa; padding: 20px; border-radius: 8px; margin: 20px 0; }" +
            ".order-number { font-size: 20px; color: #1a5744; font-weight: bold; }" +
            "table { width: 100%; border-collapse: collapse; margin: 20px 0; }" +
            "th { background: #1a5744; color: white; padding: 12px; text-align: left; }" +
            ".total-row { background: #f8f9fa; font-weight: bold; }" +
            ".footer { background: #f8f9fa; padding: 20px; text-align: center; border-radius: 0 0 10px 10px; border: 1px solid #e0e0e0; border-top: none; }" +
            "</style></head><body><div class=\"container\">" +
            "<div class=\"header\"><h1>Pharmacy</h1><p>Confirmation de commande</p></div>" +
            "<div class=\"content\">" +
            "<p>Bonjour <strong>" + commande.getClientNom() + "</strong>,</p>" +
            "<p>Nous avons bien reçu votre commande et nous vous en remercions !</p>" +
            "<div class=\"order-info\">" +
            "<p class=\"order-number\">Commande " + commande.getNumeroCommande() + "</p>" +
            "<p>📅 Date: " + commande.getDateCommande().format(dateFormat) + "</p>" +
            "<p>📍 Livraison: " + commande.getAdresseLivraison() + "</p>" +
            "<p>📞 Téléphone: " + commande.getClientTelephone() + "</p>" +
            "</div>" +
            "<h3>Détails de votre commande</h3>" +
            "<table><thead><tr><th>Produit</th><th style=\"text-align: center;\">Qté</th>" +
            "<th style=\"text-align: right;\">Prix unit.</th><th style=\"text-align: right;\">Total</th></tr></thead>" +
            "<tbody>" + lignesHtml.toString() +
            "<tr class=\"total-row\"><td colspan=\"3\" style=\"padding: 15px; text-align: right; font-size: 18px;\">Total:</td>" +
            "<td style=\"padding: 15px; text-align: right; font-size: 18px; color: #1a5744;\">" + String.format("%.2f", commande.getMontantTotal()) + " DH</td></tr>" +
            "</tbody></table>" +
            "<p>Vous pouvez suivre l'état de votre commande depuis votre espace client.</p>" +
            "</div>" +
            "<div class=\"footer\"><p>Merci pour votre confiance !</p>" +
            "<p style=\"color: #666; font-size: 12px;\">Pharmacy - Votre santé, notre priorité</p></div>" +
            "</div></body></html>";
        
        return html;
    }

    private String construireEmailExpeditionHtml(Commande commande) {
        DateTimeFormatter dateFormat = DateTimeFormatter.ofPattern("dd/MM/yyyy");
        String dateLivraison = commande.getDateLivraisonEstimee() != null ? 
            commande.getDateLivraisonEstimee().format(dateFormat) : "Bientôt";

        String html = "<!DOCTYPE html>" +
            "<html><head><meta charset=\"UTF-8\"><style>" +
            "body { font-family: 'Segoe UI', Arial, sans-serif; line-height: 1.6; color: #333; }" +
            ".container { max-width: 600px; margin: 0 auto; padding: 20px; }" +
            ".header { background: linear-gradient(135deg, #1a5744 0%, #2d7a5f 100%); color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }" +
            ".content { background: #fff; padding: 30px; border: 1px solid #e0e0e0; }" +
            ".status-box { background: #e8f5e9; border-left: 4px solid #4caf50; padding: 20px; margin: 20px 0; border-radius: 4px; }" +
            ".info-row { display: flex; justify-content: space-between; padding: 10px 0; border-bottom: 1px solid #eee; }" +
            ".footer { background: #f8f9fa; padding: 20px; text-align: center; border-radius: 0 0 10px 10px; border: 1px solid #e0e0e0; border-top: none; }" +
            "</style></head><body><div class=\"container\">" +
            "<div class=\"header\"><h1>Pharmacy</h1><p>📦 Commande expédiée</p></div>" +
            "<div class=\"content\">" +
            "<p>Bonjour <strong>" + commande.getClientNom() + "</strong>,</p>" +
            "<p>Bonne nouvelle ! Votre commande a été expédiée et est en route vers vous.</p>" +
            "<div class=\"status-box\">" +
            "<h3 style=\"margin-top: 0; color: #4caf50;\">✓ Expédiée</h3>" +
            "<p style=\"margin: 0;\">Commande <strong>" + commande.getNumeroCommande() + "</strong></p>" +
            "</div>" +
            "<div class=\"info-row\"><span><strong>Adresse de livraison:</strong></span><span>" + commande.getAdresseLivraison() + "</span></div>" +
            "<div class=\"info-row\"><span><strong>Livraison estimée:</strong></span><span>" + dateLivraison + "</span></div>" +
            "<p style=\"margin-top: 30px;\">Vous recevrez un email lorsque votre commande sera livrée.</p>" +
            "</div>" +
            "<div class=\"footer\"><p>Merci pour votre confiance !</p>" +
            "<p style=\"color: #666; font-size: 12px;\">Pharmacy - Votre santé, notre priorité</p></div>" +
            "</div></body></html>";
        
        return html;
    }

    private String construireEmailLivraisonHtml(Commande commande) {
        String html = "<!DOCTYPE html>" +
            "<html><head><meta charset=\"UTF-8\"><style>" +
            "body { font-family: 'Segoe UI', Arial, sans-serif; line-height: 1.6; color: #333; }" +
            ".container { max-width: 600px; margin: 0 auto; padding: 20px; }" +
            ".header { background: linear-gradient(135deg, #1a5744 0%, #2d7a5f 100%); color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }" +
            ".content { background: #fff; padding: 30px; border: 1px solid #e0e0e0; }" +
            ".success-box { background: #e8f5e9; border: 2px solid #4caf50; padding: 30px; margin: 20px 0; border-radius: 8px; text-align: center; }" +
            ".success-icon { font-size: 60px; margin-bottom: 15px; }" +
            ".footer { background: #f8f9fa; padding: 20px; text-align: center; border-radius: 0 0 10px 10px; border: 1px solid #e0e0e0; border-top: none; }" +
            "</style></head><body><div class=\"container\">" +
            "<div class=\"header\"><h1>Pharmacy</h1><p>✓ Commande livrée</p></div>" +
            "<div class=\"content\">" +
            "<p>Bonjour <strong>" + commande.getClientNom() + "</strong>,</p>" +
            "<div class=\"success-box\">" +
            "<div class=\"success-icon\">✓</div>" +
            "<h2 style=\"margin: 0; color: #4caf50;\">Livraison réussie !</h2>" +
            "<p style=\"margin: 10px 0 0 0;\">Commande <strong>" + commande.getNumeroCommande() + "</strong></p>" +
            "</div>" +
            "<p>Votre commande a été livrée avec succès à l'adresse suivante :</p>" +
            "<p style=\"background: #f8f9fa; padding: 15px; border-radius: 4px;\"><strong>" + commande.getAdresseLivraison() + "</strong></p>" +
            "<p>Nous espérons que vous êtes satisfait de votre achat. N'hésitez pas à nous contacter si vous avez des questions.</p>" +
            "<p style=\"margin-top: 30px; padding-top: 20px; border-top: 1px solid #eee;\">" +
            "<strong>Merci de votre confiance !</strong><br>L'équipe Pharmacy</p>" +
            "</div>" +
            "<div class=\"footer\">" +
            "<p style=\"color: #666; font-size: 12px;\">Pharmacy - Votre santé, notre priorité</p></div>" +
            "</div></body></html>";
        
        return html;
    }
}
