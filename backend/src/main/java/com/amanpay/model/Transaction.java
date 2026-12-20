package com.amanpay.model;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "transactions")
@Getter
@Setter
@NoArgsConstructor
public class Transaction {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, unique = true)
    private String reference;

    @Column(nullable = false)
    private String productTitle;

    @Column(nullable = false, precision = 12, scale = 2)
    private BigDecimal amount;

    @Column(length = 1000)
    private String imageUrl;

    @ManyToOne(optional = false)
    private User buyer;

    /** Peut etre null pour une transaction de demonstration creee sans produit du catalogue. */
    @ManyToOne
    private User seller;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private TxStatus status = TxStatus.SECURED;

    @Column(nullable = false)
    private Instant createdAt = Instant.now();

    @OneToMany(mappedBy = "transaction", cascade = CascadeType.ALL, orphanRemoval = true)
    @OrderBy("at ASC")
    private List<TxEvent> events = new ArrayList<>();

    public void moveTo(TxStatus next) {
        this.status = next;
        TxEvent e = new TxEvent();
        e.setTransaction(this);
        e.setStatus(next);
        e.setAt(Instant.now());
        this.events.add(e);
    }
}
