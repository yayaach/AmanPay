package com.amanpay.service;

import com.amanpay.model.Complaint;
import com.amanpay.model.User;
import com.amanpay.repo.ComplaintRepository;
import com.amanpay.repo.TransactionRepository;
import com.amanpay.repo.UserRepository;
import com.amanpay.web.ApiException;
import com.amanpay.web.Dto.ComplaintDto;
import com.amanpay.web.Dto.ComplaintRequest;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.concurrent.ThreadLocalRandom;

@Service
@RequiredArgsConstructor
public class ComplaintService {

    private final ComplaintRepository complaints;
    private final TransactionRepository txs;
    private final UserRepository users;
    private final NotificationService notifications;

    private static ComplaintDto toDto(Complaint c) {
        return new ComplaintDto(c.getReference(), c.getSubject(), c.getDescription(), c.getStatus(),
                c.getTransactionRef(), c.getCreatedAt());
    }

    @Transactional(readOnly = true)
    public List<ComplaintDto> list(User principal) {
        User u = users.getReferenceById(principal.getId());
        return complaints.findByUserOrderByCreatedAtDesc(u).stream().map(ComplaintService::toDto).toList();
    }

    @Transactional
    public ComplaintDto create(User principal, ComplaintRequest r) {
        User u = users.getReferenceById(principal.getId());

        String txRef = r.transactionRef() == null || r.transactionRef().isBlank() ? null : r.transactionRef().trim();
        if (txRef != null) {
            boolean mine = txs.findByReference(txRef)
                    .filter(t -> t.getBuyer().getId().equals(principal.getId())
                            || (t.getSeller() != null && t.getSeller().getId().equals(principal.getId())))
                    .isPresent();
            if (!mine) {
                throw ApiException.badRequest("Référence de transaction introuvable.");
            }
        }

        Complaint c = new Complaint();
        c.setReference(newReference());
        c.setSubject(r.subject().trim());
        c.setDescription(r.description().trim());
        c.setTransactionRef(txRef);
        c.setUser(u);
        complaints.save(c);

        notifications.notify(u, "Votre réclamation " + c.getReference() + " a bien été enregistrée.", txRef);
        return toDto(c);
    }

    private String newReference() {
        String ref;
        do {
            ref = "REC-" + (100000 + ThreadLocalRandom.current().nextInt(900000));
        } while (complaints.existsByReference(ref));
        return ref;
    }
}
