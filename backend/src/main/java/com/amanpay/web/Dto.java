package com.amanpay.web;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import jakarta.validation.constraints.Size;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.List;

/** Tous les objets echanges avec le front (requetes et reponses JSON). */
public final class Dto {

    private Dto() {
    }

    // ---------- Auth / compte ----------

    public record UserDto(Long id, String name, String email, String phone, String country,
                          String profileImage, boolean seller, String sellerStatus) {
    }

    public record AuthResponse(String token, UserDto user) {
    }

    public record RegisterRequest(
            @NotBlank(message = "Veuillez saisir votre nom complet.") String name,
            @NotBlank(message = "Veuillez saisir votre adresse e-mail.")
            @Email(message = "Adresse e-mail invalide.") String email,
            @NotBlank(message = "Veuillez saisir un mot de passe.")
            @Size(min = 6, max = 100, message = "Le mot de passe doit contenir au moins 6 caractères.") String password,
            String phone, String country, String profileImage) {
    }

    public record LoginRequest(
            @NotBlank(message = "Veuillez remplir tous les champs obligatoires.") String email,
            @NotBlank(message = "Veuillez remplir tous les champs obligatoires.") String password) {
    }

    public record UpdateProfileRequest(
            @NotBlank(message = "Veuillez saisir votre nom complet.") String name,
            String phone, String country, String profileImage) {
    }

    public record SellerRequestBody(
            @NotBlank(message = "Le document d'identité est requis.") String idDocument,
            @NotBlank(message = "La photo de vérification est requise.") String selfie) {
    }

    // ---------- Produits ----------

    public record ProductDto(Long id, String title, String description, BigDecimal amount,
                             String imageUrl, String sellerName, boolean mine) {
    }

    public record ProductRequest(
            @NotBlank(message = "Le nom du produit est requis.") @Size(max = 120, message = "Nom trop long.") String title,
            @Size(max = 2000, message = "Description trop longue.") String description,
            @NotNull(message = "Le montant est requis.") @Positive(message = "Le montant doit être positif.") BigDecimal amount,
            String imageUrl) {
    }

    // ---------- Transactions ----------

    public record EventDto(String status, String label, Instant at) {
    }

    public record TransactionDto(String reference, String productTitle, BigDecimal amount, String imageUrl,
                                 String status, String statusLabel, int step, String role,
                                 String buyerName, String sellerName, Instant createdAt,
                                 List<EventDto> events, List<String> actions) {
    }

    public record CreateTransactionRequest(Long productId, String productName, BigDecimal amount) {
    }

    // ---------- Reclamations ----------

    public record ComplaintDto(String reference, String subject, String description, String status,
                               String transactionRef, Instant createdAt) {
    }

    public record ComplaintRequest(
            @NotBlank(message = "Le sujet est requis.") @Size(max = 150, message = "Sujet trop long.") String subject,
            @NotBlank(message = "La description est requise.") @Size(max = 4000, message = "Description trop longue.") String description,
            String transactionRef) {
    }

    // ---------- Notifications ----------

    public record NotificationDto(Long id, String message, String link, boolean read, Instant createdAt) {
    }
}
