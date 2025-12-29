package com.rentmate.modules.document.internal.repository;

import com.rentmate.modules.document.internal.model.Document;
import com.rentmate.modules.document.internal.model.RelatedEntityType;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.UUID;

public interface DocumentRepository extends JpaRepository<Document, UUID> {
    List<Document> findByRelatedEntityAndRelatedEntityId(RelatedEntityType relatedEntity, UUID relatedEntityId);
    
    List<Document> findByRelatedEntity(RelatedEntityType relatedEntity);
}

