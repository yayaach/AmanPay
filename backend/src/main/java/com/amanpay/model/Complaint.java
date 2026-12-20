package com.amanpay.model;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.Instant;

@Entity
@Getter
@Setter
@NoArgsConstructor
public class Complaint {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, unique = true)
    private String reference;

    @Column(nullable = false)
    private String subject;

    @Column(nullable = false, length = 4000)
    private String description;

    @Column(nullable = false)
    private String status = "En attente";

    /** Reference de la transaction concernee (facultatif). */
    private String transactionRef;

    @ManyToOne(optional = false)
    private User user;

    @Column(nullable = false)
    private Instant createdAt = Instant.now();
}
