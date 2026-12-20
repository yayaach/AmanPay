package com.amanpay.model;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.Instant;

@Entity
@Table(name = "users")
@Getter
@Setter
@NoArgsConstructor
public class User {

    public enum SellerStatus { NONE, PENDING, APPROVED }

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String name;

    @Column(nullable = false, unique = true)
    private String email;

    @Column(nullable = false)
    private String passwordHash;

    private String phone;
    private String country;

    @Lob
    private String profileImage;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private SellerStatus sellerStatus = SellerStatus.NONE;

    /** Documents de verification vendeur (demo). Ne sont jamais renvoyes par l'API. */
    @Lob
    private String sellerIdDocument;
    @Lob
    private String sellerSelfie;

    @Column(nullable = false)
    private Instant createdAt = Instant.now();

    public boolean isSeller() {
        return sellerStatus == SellerStatus.APPROVED;
    }
}
