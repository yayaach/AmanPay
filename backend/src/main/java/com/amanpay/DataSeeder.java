package com.amanpay;

import com.amanpay.model.Product;
import com.amanpay.model.Transaction;
import com.amanpay.model.TxStatus;
import com.amanpay.model.User;
import com.amanpay.model.User.SellerStatus;
import com.amanpay.repo.ProductRepository;
import com.amanpay.repo.TransactionRepository;
import com.amanpay.repo.UserRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.Instant;
import java.time.temporal.ChronoUnit;

/** Cree deux comptes de demonstration, des produits et deux transactions au premier demarrage. */
@Component
@ConditionalOnProperty(name = "app.seed.enabled", havingValue = "true")
public class DataSeeder implements CommandLineRunner {

    private final UserRepository users;
    private final ProductRepository products;
    private final TransactionRepository txs;
    private final PasswordEncoder encoder;

    public DataSeeder(UserRepository users, ProductRepository products,
                      TransactionRepository txs, PasswordEncoder encoder) {
        this.users = users;
        this.products = products;
        this.txs = txs;
        this.encoder = encoder;
    }

    @Override
    @Transactional
    public void run(String... args) {
        if (users.count() > 0) {
            return;
        }

        User seller = newUser("Karim Bennani", "karim@amanpay.demo", "+212 6 11 22 33 44");
        seller.setSellerStatus(SellerStatus.APPROVED);
        User buyer = newUser("Sara El Idrissi", "sara@amanpay.demo", "+212 6 55 66 77 88");
        users.save(seller);
        users.save(buyer);

        Product iphone = product(seller, "iPhone 14 Pro", "Très bon état, batterie à 91 %.", "5200",
                "https://images.unsplash.com/photo-1592899677977-9c10ca588bbd?w=500");
        Product macbook = product(seller, "MacBook Air M2", "16 Go / 512 Go, comme neuf.", "7800",
                "https://images.unsplash.com/photo-1517336714731-489689fd1ca8?w=500");
        product(seller, "Apple Watch", "Série 8, boîtier aluminium, avec bracelet.", "2100",
                "https://images.unsplash.com/photo-1544117519-31a4b719223d?w=500");

        txs.save(transaction("AM-001", iphone, buyer, seller, TxStatus.INSPECTION, 2));
        txs.save(transaction("AM-002", macbook, buyer, seller, TxStatus.DELIVERED, 5));

        System.out.println("[AmanPay] Comptes de démonstration : sara@amanpay.demo (acheteur) et "
                + "karim@amanpay.demo (vendeur), mot de passe : demo1234");
    }

    private User newUser(String name, String email, String phone) {
        User u = new User();
        u.setName(name);
        u.setEmail(email);
        u.setPhone(phone);
        u.setCountry("Maroc");
        u.setPasswordHash(encoder.encode("demo1234"));
        return u;
    }

    private Product product(User seller, String title, String description, String amount, String image) {
        Product p = new Product();
        p.setSeller(seller);
        p.setTitle(title);
        p.setDescription(description);
        p.setAmount(new BigDecimal(amount));
        p.setImageUrl(image);
        return products.save(p);
    }

    /** Rejoue les etapes jusqu'au statut voulu, avec des dates espacees dans le passe. */
    private Transaction transaction(String ref, Product p, User buyer, User seller,
                                    TxStatus target, int daysAgo) {
        Transaction t = new Transaction();
        t.setReference(ref);
        t.setProductTitle(p.getTitle());
        t.setAmount(p.getAmount());
        t.setImageUrl(p.getImageUrl());
        t.setBuyer(buyer);
        t.setSeller(seller);
        Instant start = Instant.now().minus(daysAgo, ChronoUnit.DAYS);
        t.setCreatedAt(start);

        int hours = 0;
        for (TxStatus s : TxStatus.values()) {
            t.moveTo(s);
            t.getEvents().get(t.getEvents().size() - 1).setAt(start.plus(hours, ChronoUnit.HOURS));
            hours += 18;
            if (s == target) {
                break;
            }
        }
        return t;
    }
}
