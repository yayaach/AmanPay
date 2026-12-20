package com.amanpay.repo;

import com.amanpay.model.Transaction;
import com.amanpay.model.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;

public interface TransactionRepository extends JpaRepository<Transaction, Long> {

    @Query("""
            select t from Transaction t
            where (t.buyer = :user or t.seller = :user)
              and (lower(t.productTitle) like lower(concat('%', :q, '%'))
                   or lower(t.reference) like lower(concat('%', :q, '%')))
            order by t.createdAt desc
            """)
    List<Transaction> findForUser(@Param("user") User user, @Param("q") String q);

    Optional<Transaction> findByReference(String reference);

    boolean existsByReference(String reference);
}
