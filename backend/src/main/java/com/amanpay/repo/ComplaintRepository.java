package com.amanpay.repo;

import com.amanpay.model.Complaint;
import com.amanpay.model.User;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface ComplaintRepository extends JpaRepository<Complaint, Long> {
    List<Complaint> findByUserOrderByCreatedAtDesc(User user);

    boolean existsByReference(String reference);
}
