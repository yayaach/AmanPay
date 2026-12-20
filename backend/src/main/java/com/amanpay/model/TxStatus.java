package com.amanpay.model;

/**
 * Etapes d'une transaction. Le numero d'etape correspond a la timeline du front :
 * 0 Paiement initie, 1 Paiement securise, 2 Expedie, 3 Livre, 4 Inspection, 5 Paiement libere.
 */
public enum TxStatus {
    SECURED(1, "Paiement sécurisé"),
    SHIPPED(2, "Produit expédié"),
    DELIVERED(3, "Livré"),
    INSPECTION(4, "En inspection"),
    RELEASED(5, "Paiement libéré");

    private final int step;
    private final String label;

    TxStatus(int step, String label) {
        this.step = step;
        this.label = label;
    }

    public int getStep() {
        return step;
    }

    public String getLabel() {
        return label;
    }
}
