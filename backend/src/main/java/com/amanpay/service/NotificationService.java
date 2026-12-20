package com.amanpay.service;

import com.amanpay.model.Notification;
import com.amanpay.model.User;
import com.amanpay.repo.NotificationRepository;
import com.amanpay.web.ApiException;
import com.amanpay.web.Dto.NotificationDto;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
public class NotificationService {

    private final NotificationRepository repo;

    @Transactional
    public void notify(User user, String message, String link) {
        if (user == null) {
            return;
        }
        Notification n = new Notification();
        n.setUser(user);
        n.setMessage(message);
        n.setLink(link);
        repo.save(n);
    }

    @Transactional(readOnly = true)
    public List<NotificationDto> list(User user) {
        return repo.findTop30ByUserOrderByCreatedAtDesc(user).stream()
                .map(n -> new NotificationDto(n.getId(), n.getMessage(), n.getLink(), n.isRead(), n.getCreatedAt()))
                .toList();
    }

    @Transactional
    public void markAllRead(User user) {
        List<Notification> unread = repo.findByUserAndReadFalse(user);
        unread.forEach(n -> n.setRead(true));
    }

    @Transactional
    public void markRead(User user, Long id) {
        Notification n = repo.findById(id)
                .filter(x -> x.getUser().getId().equals(user.getId()))
                .orElseThrow(() -> ApiException.notFound("Notification introuvable."));
        n.setRead(true);
    }
}
