package com.amanpay.service;

import com.amanpay.model.User;
import com.amanpay.repo.UserRepository;
import com.amanpay.security.JwtService;
import com.amanpay.web.ApiException;
import com.amanpay.web.Dto.AuthResponse;
import com.amanpay.web.Dto.LoginRequest;
import com.amanpay.web.Dto.RegisterRequest;
import com.amanpay.web.Dto.UserDto;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class AuthService {

    private final UserRepository users;
    private final PasswordEncoder encoder;
    private final JwtService jwt;

    public static UserDto toDto(User u) {
        return new UserDto(u.getId(), u.getName(), u.getEmail(), u.getPhone(), u.getCountry(),
                u.getProfileImage(), u.isSeller(), u.getSellerStatus().name());
    }

    public AuthResponse register(RegisterRequest r) {
        String email = r.email().trim().toLowerCase();
        if (users.existsByEmailIgnoreCase(email)) {
            throw ApiException.conflict("Un compte existe déjà avec cette adresse e-mail.");
        }
        User u = new User();
        u.setName(r.name().trim());
        u.setEmail(email);
        u.setPasswordHash(encoder.encode(r.password()));
        u.setPhone(r.phone() == null ? null : r.phone().trim());
        u.setCountry(r.country() == null || r.country().isBlank() ? "Maroc" : r.country().trim());
        u.setProfileImage(Images.check(r.profileImage(), "Photo de profil", false));
        users.save(u);
        return new AuthResponse(jwt.generate(u), toDto(u));
    }

    public AuthResponse login(LoginRequest r) {
        User u = users.findByEmailIgnoreCase(r.email().trim())
                .filter(x -> encoder.matches(r.password(), x.getPasswordHash()))
                .orElseThrow(() -> new ApiException(HttpStatus.UNAUTHORIZED, "E-mail ou mot de passe incorrect."));
        return new AuthResponse(jwt.generate(u), toDto(u));
    }
}
