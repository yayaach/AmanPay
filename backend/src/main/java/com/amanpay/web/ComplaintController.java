package com.amanpay.web;

import com.amanpay.model.User;
import com.amanpay.service.ComplaintService;
import com.amanpay.web.Dto.ComplaintDto;
import com.amanpay.web.Dto.ComplaintRequest;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/complaints")
@RequiredArgsConstructor
public class ComplaintController {

    private final ComplaintService complaints;

    @GetMapping
    public List<ComplaintDto> list(@AuthenticationPrincipal User user) {
        return complaints.list(user);
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public ComplaintDto create(@AuthenticationPrincipal User user, @Valid @RequestBody ComplaintRequest request) {
        return complaints.create(user, request);
    }
}
