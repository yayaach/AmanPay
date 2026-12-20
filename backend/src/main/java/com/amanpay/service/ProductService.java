package com.amanpay.service;

import com.amanpay.model.Product;
import com.amanpay.model.User;
import com.amanpay.repo.ProductRepository;
import com.amanpay.repo.UserRepository;
import com.amanpay.web.ApiException;
import com.amanpay.web.Dto.ProductDto;
import com.amanpay.web.Dto.ProductRequest;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.List;

@Service
@RequiredArgsConstructor
public class ProductService {

    private static final String DEFAULT_IMAGE =
            "https://images.unsplash.com/photo-1498049794561-7780e7231661?w=500";
    private static final BigDecimal MAX_AMOUNT = new BigDecimal("10000000");

    private final ProductRepository products;
    private final UserRepository users;

    private static ProductDto toDto(Product p, User viewer) {
        return new ProductDto(p.getId(), p.getTitle(), p.getDescription(), p.getAmount(), p.getImageUrl(),
                p.getSeller().getName(), p.getSeller().getId().equals(viewer.getId()));
    }

    @Transactional(readOnly = true)
    public List<ProductDto> search(User viewer, String q) {
        String query = q == null ? "" : q.trim();
        return products.search(query).stream().map(p -> toDto(p, viewer)).toList();
    }

    @Transactional(readOnly = true)
    public List<ProductDto> mine(User viewer) {
        User seller = users.getReferenceById(viewer.getId());
        return products.findBySellerAndActiveTrueOrderByCreatedAtDesc(seller).stream()
                .map(p -> toDto(p, viewer)).toList();
    }

    @Transactional
    public ProductDto create(User principal, ProductRequest r) {
        User seller = users.findById(principal.getId())
                .orElseThrow(() -> ApiException.notFound("Utilisateur introuvable."));
        if (!seller.isSeller()) {
            throw ApiException.forbidden("Devenez vendeur pour publier des produits.");
        }
        if (r.amount().compareTo(MAX_AMOUNT) > 0) {
            throw ApiException.badRequest("Montant trop élevé.");
        }
        Product p = new Product();
        p.setTitle(r.title().trim());
        p.setDescription(r.description() == null ? null : r.description().trim());
        p.setAmount(r.amount());
        String image = Images.check(r.imageUrl(), "Image du produit", false);
        p.setImageUrl(image == null ? DEFAULT_IMAGE : image);
        p.setSeller(seller);
        products.save(p);
        return toDto(p, principal);
    }

    @Transactional
    public void delete(User principal, Long id) {
        Product p = products.findById(id)
                .filter(x -> x.getSeller().getId().equals(principal.getId()))
                .orElseThrow(() -> ApiException.notFound("Produit introuvable."));
        // Suppression logique : les transactions existantes gardent leurs informations.
        p.setActive(false);
    }
}
