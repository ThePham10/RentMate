package com.rentmate.modules.document.internal.model;

import com.rentmate.core.common.BaseEntity;
import jakarta.persistence.*;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.util.UUID;

@Entity
@Table(name = "documents")
@Getter
@Setter
@NoArgsConstructor
public class Document extends BaseEntity {

    @Column(name = "file_name", nullable = false)
    private String fileName;

    @Column(name = "file_url", nullable = false)
    private String fileUrl;

    @Column(name = "file_type", nullable = false)
    private String fileType; // PDF, JPG, PNG, etc.

    @Enumerated(EnumType.STRING)
    @Column(name = "related_entity", nullable = false)
    private RelatedEntityType relatedEntity;

    @Column(name = "related_entity_id", nullable = false)
    private UUID relatedEntityId;

    public Document(String fileName, String fileUrl, String fileType, RelatedEntityType relatedEntity, UUID relatedEntityId) {
        this.fileName = fileName;
        this.fileUrl = fileUrl;
        this.fileType = fileType;
        this.relatedEntity = relatedEntity;
        this.relatedEntityId = relatedEntityId;
    }
}

