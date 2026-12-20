package com.amanpay.repo;

import com.amanpay.model.Product;
import com.amanpay.model.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;

public interface ProductRepository extends JpaRepository<Product, Long> {

    @Query("""
            select p from Product p
            where p.active = true
              and lower(p.title) like lower(concat('%', :q, '%'))
            order by p.createdAt desc
            """)
    List<Product> search(@Param("q") String q);

    List<Product> findBySellerAndActiveTrueOrderByCreatedAtDesc(User seller);
}
