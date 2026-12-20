package com.amanpay.web;

import com.amanpay.model.User;
import com.amanpay.service.UserService;
import com.amanpay.web.Dto.SellerRequestBody;
import com.amanpay.web.Dto.UpdateProfileRequest;
import com.amanpay.web.Dto.UserDto;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/me")
@RequiredArgsConstructor
public class MeController {

    private final UserService users;

    @GetMapping
    public UserDto me(@AuthenticationPrincipal User user) {
        return users.me(user);
    }

    @PutMapping
    public UserDto update(@AuthenticationPrincipal User user, @Valid @RequestBody UpdateProfileRequest request) {
        return users.updateProfile(user, request);
    }

    @PostMapping("/seller-request")
    public UserDto sellerRequest(@AuthenticationPrincipal User user, @Valid @RequestBody SellerRequestBody body) {
        return users.requestSeller(user, body);
    }
}
