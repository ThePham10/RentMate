package com.rentmate.modules.payment.internal.repository;

import com.rentmate.modules.payment.internal.model.PaymentTransaction;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.UUID;

public interface PaymentTransactionRepository extends JpaRepository<PaymentTransaction, UUID> {
    List<PaymentTransaction> findByLeaseId(UUID leaseId);
    
    List<PaymentTransaction> findBySenderId(UUID senderId);
    
    List<PaymentTransaction> findByReceiverId(UUID receiverId);
    
    List<PaymentTransaction> findByInvoiceId(UUID invoiceId);
}

