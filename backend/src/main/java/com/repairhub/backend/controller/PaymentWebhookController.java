package com.repairhub.backend.controller;

import com.repairhub.backend.common.*;
import com.repairhub.backend.service.PaymentService;
import org.springframework.web.bind.annotation.*;
import jakarta.validation.Valid;
import java.util.Map;

@RestController
@RequestMapping("/api/v1/payments/webhook")
public class PaymentWebhookController {
    private final PaymentService payments;

    public PaymentWebhookController(PaymentService p) {
        payments = p;
    }

    @PostMapping
    public ApiResponse<Map<String, Object>> receive(@Valid @RequestBody Requests.PaymentWebhook r,
            @RequestHeader(value = "X-Webhook-Signature", required = false) String sig) {
        return ApiResponse.ok(payments.process(r, sig));
    }
}
