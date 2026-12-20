package com.amanpay.service;

import com.amanpay.model.User;
import com.amanpay.model.User.SellerStatus;
import com.amanpay.repo.UserRepository;
import com.amanpay.web.ApiException;
import com.amanpay.web.Dto.SellerRequestBody;
import com.amanpay.web.Dto.UpdateProfileRequest;
import com.amanpay.web.Dto.UserDto;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class UserService {

    private final UserRepository users;
    private final NotificationService notifications;

    @Value("${app.seller.auto-approve:true}")
    private boolean autoApprove;

    @Transactional(readOnly = true)
    public UserDto me(User principal) {
        return AuthService.toDto(load(principal));
    }

    @Transactional
    public UserDto updateProfile(User principal, UpdateProfileRequest r) {
        User u = load(principal);
        u.setName(r.name().trim());
        u.setPhone(r.phone() == null ? null : r.phone().trim());
        if (r.country() != null && !r.country().isBlank()) {
            u.setCountry(r.country().trim());
        }
        // Une valeur vide conserve la photo actuelle ; "remove" n'est pas gere dans cette version.
        if (r.profileImage() != null && !r.profileImage().isBlank()) {
            u.setProfileImage(Images.check(r.profileImage(), "Photo de profil", false));
        }
        return AuthService.toDto(u);
    }

    @Transactional
    public UserDto requestSeller(User principal, SellerRequestBody body) {
        User u = load(principal);
        if (u.getSellerStatus() == SellerStatus.APPROVED) {
            throw ApiException.conflict("Votre compte est déjà vendeur.");
        }
        u.setSellerIdDocument(Images.check(body.idDocument(), "Document d'identité", true));
        u.setSellerSelfie(Images.check(body.selfie(), "Photo de vérification", false));
        u.setSellerStatus(autoApprove ? SellerStatus.APPROVED : SellerStatus.PENDING);
        notifications.notify(u, autoApprove
                ? "Votre compte vendeur est activé. Vous pouvez publier vos produits."
                : "Votre demande vendeur est en cours de vérification.", null);
        return AuthService.toDto(u);
    }

    private User load(User principal) {
        return users.findById(principal.getId())
                .orElseThrow(() -> ApiException.notFound("Utilisateur introuvable."));
    }
}
