package com.rentmate.modules.document.dto;

import com.rentmate.modules.document.internal.model.Document;
import com.rentmate.modules.document.internal.model.RelatedEntityType;
import lombok.Data;

import java.time.Instant;
import java.util.UUID;

@Data
public class DocumentResponse {
    private UUID id;
    private String fileName;
    private String fileUrl;
    private String fileType;
    private RelatedEntityType relatedEntity;
    private UUID relatedEntityId;
    private Instant createdAt;
    private Instant updatedAt;

    public static DocumentResponse fromDocument(Document document) {
        DocumentResponse response = new DocumentResponse();
        response.setId(document.getId());
        response.setFileName(document.getFileName());
        response.setFileUrl(document.getFileUrl());
        response.setFileType(document.getFileType());
        response.setRelatedEntity(document.getRelatedEntity());
        response.setRelatedEntityId(document.getRelatedEntityId());
        response.setCreatedAt(document.getCreatedAt());
        response.setUpdatedAt(document.getUpdatedAt());
        return response;
    }
}

