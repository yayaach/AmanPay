package com.amanpay.service;

import com.amanpay.web.ApiException;

/** Validation simple des images envoyees par le front (URL ou data URL base64). */
public final class Images {

    private static final int MAX_LENGTH = 700_000; // ~500 Ko en base64

    private Images() {
    }

    public static String check(String value, String label, boolean allowPdf) {
        if (value == null || value.isBlank()) {
            return null;
        }
        boolean ok = value.startsWith("data:image/")
                || value.startsWith("https://")
                || value.startsWith("http://")
                || (allowPdf && value.startsWith("data:application/pdf"));
        if (!ok) {
            throw ApiException.badRequest(label + " : format non supporté.");
        }
        if (value.length() > MAX_LENGTH) {
            throw ApiException.badRequest(label + " : fichier trop volumineux (max. 500 Ko).");
        }
        return value;
    }
}
