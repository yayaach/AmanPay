package com.amanpay.service;

import com.amanpay.model.Product;
import com.amanpay.model.Transaction;
import com.amanpay.model.TxStatus;
import com.amanpay.model.User;
import com.amanpay.repo.ProductRepository;
import com.amanpay.repo.TransactionRepository;
import com.amanpay.repo.UserRepository;
import com.amanpay.web.ApiException;
import com.amanpay.web.Dto.CreateTransactionRequest;
import com.amanpay.web.Dto.EventDto;
import com.amanpay.web.Dto.TransactionDto;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.List;
import java.util.concurrent.ThreadLocalRandom;

/**
 * Cycle de vie d'une transaction :
 * SECURED --(vendeur) SHIP--> SHIPPED --(acheteur) DELIVER--> DELIVERED
 * DELIVERED --(acheteur) INSPECT--> INSPECTION  (facultatif)
 * DELIVERED | INSPECTION --(acheteur) CONFIRM--> RELEASED
 *
 * Aucun vrai paiement n'est effectue : le service simule la mise sous sequestre.
 */
@Service
@RequiredArgsConstructor
public class TransactionService {

    public enum Action { SHIP, DELIVER, INSPECT, CONFIRM }

    private static final String DEFAULT_IMAGE =
            "https://images.unsplash.com/photo-1498049794561-7780e7231661?w=500";
    private static final BigDecimal MAX_AMOUNT = new BigDecimal("10000000");

    private final TransactionRepository txs;
    private final ProductRepository products;
    private final UserRepository users;
    private final NotificationService notifications;

    @Transactional(readOnly = true)
    public List<TransactionDto> list(User viewer, String q) {
        String query = q == null ? "" : q.trim();
        User u = users.getReferenceById(viewer.getId());
        return txs.findForUser(u, query).stream().map(t -> toDto(t, viewer)).toList();
    }

    @Transactional(readOnly = true)
    public TransactionDto get(User viewer, String reference) {
        return toDto(find(viewer, reference), viewer);
    }

    @Transactional
    public TransactionDto create(User principal, CreateTransactionRequest r) {
        User buyer = users.getReferenceById(principal.getId());
        Transaction t = new Transaction();
        t.setReference(newReference());

        if (r.productId() != null) {
            Product p = products.findById(r.productId())
                    .filter(Product::isActive)
                    .orElseThrow(() -> ApiException.notFound("Produit introuvable."));
            if (p.getSeller().getId().equals(principal.getId())) {
                throw ApiException.badRequest("Vous ne pouvez pas acheter votre propre produit.");
            }
            t.setProductTitle(p.getTitle());
            t.setAmount(p.getAmount());
            t.setImageUrl(p.getImageUrl());
            t.setSeller(p.getSeller());
        } else {
            // Transaction de demonstration sans vendeur : l'acheteur fait avancer toutes les etapes.
            if (r.productName() == null || r.productName().isBlank()) {
                throw ApiException.badRequest("Le nom du produit est requis.");
            }
            if (r.amount() == null || r.amount().signum() <= 0) {
                throw ApiException.badRequest("Le montant doit être supérieur à 0.");
            }
            if (r.amount().compareTo(MAX_AMOUNT) > 0) {
                throw ApiException.badRequest("Montant trop élevé.");
            }
            t.setProductTitle(r.productName().trim());
            t.setAmount(r.amount());
            t.setImageUrl(DEFAULT_IMAGE);
        }

        t.setBuyer(buyer);
        t.moveTo(TxStatus.SECURED);
        txs.save(t);

        notifications.notify(t.getSeller(),
                "Nouvelle commande " + t.getReference() + " : " + t.getProductTitle() + ". Pensez à l'expédier.",
                t.getReference());
        notifications.notify(buyer,
                "Paiement sécurisé pour " + t.getProductTitle() + " (" + t.getReference() + ").",
                t.getReference());
        return toDto(t, principal);
    }

    @Transactional
    public TransactionDto perform(User principal, String reference, String actionName) {
        Action action;
        try {
            action = Action.valueOf(actionName.trim().toUpperCase());
        } catch (IllegalArgumentException e) {
            throw ApiException.badRequest("Action inconnue.");
        }

        Transaction t = find(principal, reference);
        if (!availableActions(t, principal).contains(action.name())) {
            throw ApiException.conflict("Cette action n'est pas disponible pour cette transaction.");
        }

        String ref = t.getReference();
        String title = t.getProductTitle();
        switch (action) {
            case SHIP -> {
                t.moveTo(TxStatus.SHIPPED);
                notifications.notify(t.getBuyer(), title + " (" + ref + ") a été expédié.", ref);
            }
            case DELIVER -> {
                t.moveTo(TxStatus.DELIVERED);
                notifications.notify(t.getSeller(), "Le client a reçu " + title + " (" + ref + ").", ref);
            }
            case INSPECT -> {
                t.moveTo(TxStatus.INSPECTION);
                notifications.notify(t.getSeller(), "Inspection en cours pour " + title + " (" + ref + ").", ref);
            }
            case CONFIRM -> {
                t.moveTo(TxStatus.RELEASED);
                notifications.notify(t.getSeller(),
                        "Paiement libéré : " + t.getAmount().stripTrailingZeros().toPlainString()
                                + " MAD pour " + title + " (" + ref + ").", ref);
            }
        }
        return toDto(t, principal);
    }

    // ---------- helpers ----------

    private Transaction find(User viewer, String reference) {
        return txs.findByReference(reference)
                .filter(t -> isBuyer(t, viewer) || isSeller(t, viewer))
                .orElseThrow(() -> ApiException.notFound("Transaction introuvable."));
    }

    private static boolean isBuyer(Transaction t, User u) {
        return t.getBuyer().getId().equals(u.getId());
    }

    private static boolean isSeller(Transaction t, User u) {
        return t.getSeller() != null && t.getSeller().getId().equals(u.getId());
    }

    private static List<String> availableActions(Transaction t, User u) {
        boolean buyer = isBuyer(t, u);
        boolean seller = isSeller(t, u);
        boolean demoSelf = t.getSeller() == null && buyer;
        List<String> actions = new ArrayList<>();
        switch (t.getStatus()) {
            case SECURED -> {
                if (seller || demoSelf) actions.add(Action.SHIP.name());
            }
            case SHIPPED -> {
                if (buyer) actions.add(Action.DELIVER.name());
            }
            case DELIVERED -> {
                if (buyer) {
                    actions.add(Action.INSPECT.name());
                    actions.add(Action.CONFIRM.name());
                }
            }
            case INSPECTION -> {
                if (buyer) actions.add(Action.CONFIRM.name());
            }
            case RELEASED -> {
            }
        }
        return actions;
    }

    private TransactionDto toDto(Transaction t, User viewer) {
        List<EventDto> events = t.getEvents().stream()
                .map(e -> new EventDto(e.getStatus().name(), e.getStatus().getLabel(), e.getAt()))
                .toList();
        return new TransactionDto(
                t.getReference(), t.getProductTitle(), t.getAmount(), t.getImageUrl(),
                t.getStatus().name(), t.getStatus().getLabel(), t.getStatus().getStep(),
                isBuyer(t, viewer) ? "BUYER" : "SELLER",
                t.getBuyer().getName(),
                t.getSeller() == null ? null : t.getSeller().getName(),
                t.getCreatedAt(), events, availableActions(t, viewer));
    }

    private String newReference() {
        String ref;
        do {
            ref = "AM-" + (100000 + ThreadLocalRandom.current().nextInt(900000));
        } while (txs.existsByReference(ref));
        return ref;
    }
}
