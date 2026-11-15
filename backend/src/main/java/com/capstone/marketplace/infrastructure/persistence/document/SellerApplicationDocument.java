package com.capstone.marketplace.infrastructure.persistence.document;

import com.capstone.marketplace.domain.model.SellerApplication;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.springframework.data.annotation.CreatedDate;
import org.springframework.data.annotation.Id;
import org.springframework.data.annotation.LastModifiedDate;
import org.springframework.data.mongodb.core.index.Indexed;
import org.springframework.data.mongodb.core.mapping.Document;

import java.time.Instant;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Document(collection = "seller_applications")
public class SellerApplicationDocument {

    @Id
    private String id;

    @Indexed
    private String userId;

    private String storeName;
    private String description;

    @Indexed
    private SellerApplication.Status status;

    private String reviewedBy;
    private String rejectionReason;
    private Instant reviewedAt;

    @CreatedDate
    private Instant createdAt;

    @LastModifiedDate
    private Instant updatedAt;
}

