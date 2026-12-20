package com.amanpay.repo;

import com.amanpay.model.Notification;
import com.amanpay.model.User;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface NotificationRepository extends JpaRepository<Notification, Long> {
    List<Notification> findTop30ByUserOrderByCreatedAtDesc(User user);

    List<Notification> findByUserAndReadFalse(User user);
}
