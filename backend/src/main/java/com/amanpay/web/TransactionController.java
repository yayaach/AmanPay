package com.amanpay.web;

import com.amanpay.model.User;
import com.amanpay.service.TransactionService;
import com.amanpay.web.Dto.CreateTransactionRequest;
import com.amanpay.web.Dto.TransactionDto;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/transactions")
@RequiredArgsConstructor
public class TransactionController {

    private final TransactionService transactions;

    @GetMapping
    public List<TransactionDto> list(@AuthenticationPrincipal User user,
                                     @RequestParam(required = false) String q) {
        return transactions.list(user, q);
    }

    @GetMapping("/{reference}")
    public TransactionDto get(@AuthenticationPrincipal User user, @PathVariable String reference) {
        return transactions.get(user, reference);
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public TransactionDto create(@AuthenticationPrincipal User user, @RequestBody CreateTransactionRequest request) {
        return transactions.create(user, request);
    }

    /** action = ship | deliver | inspect | confirm */
    @PostMapping("/{reference}/actions/{action}")
    public TransactionDto perform(@AuthenticationPrincipal User user,
                                  @PathVariable String reference,
                                  @PathVariable String action) {
        return transactions.perform(user, reference, action);
    }
}
