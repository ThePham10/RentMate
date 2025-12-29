package com.rentmate.modules.document.controller;

import com.rentmate.modules.document.api.DocumentService;
import com.rentmate.modules.document.dto.DocumentResponse;
import com.rentmate.modules.document.internal.model.RelatedEntityType;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/documents")
@RequiredArgsConstructor
@Tag(name = "Document Management")
@SecurityRequirement(name = "bearerAuth")
public class DocumentController {

    private final DocumentService documentService;

    @Operation(summary = "Upload a document")
    @PostMapping
    public ResponseEntity<DocumentResponse> uploadDocument(
            @RequestParam("file") MultipartFile file,
            @RequestParam("relatedEntity") RelatedEntityType relatedEntity,
            @RequestParam("relatedEntityId") UUID relatedEntityId,
            @RequestParam(value = "folder", defaultValue = "documents") String folder,
            Authentication authentication) {
        if (authentication == null || !authentication.isAuthenticated()) {
            throw new SecurityException("Need authenticated user.");
        }

        DocumentResponse document = documentService.saveDocument(file, relatedEntity, relatedEntityId, folder);
        return ResponseEntity.ok(document);
    }

    @Operation(summary = "Get documents by entity")
    @GetMapping("/entity/{relatedEntity}/{relatedEntityId}")
    public ResponseEntity<List<DocumentResponse>> getDocumentsByEntity(
            @PathVariable RelatedEntityType relatedEntity,
            @PathVariable UUID relatedEntityId,
            Authentication authentication) {
        if (authentication == null || !authentication.isAuthenticated()) {
            throw new SecurityException("Need authenticated user.");
        }

        List<DocumentResponse> documents = documentService.getDocumentsByEntity(relatedEntity, relatedEntityId);
        return ResponseEntity.ok(documents);
    }

    @Operation(summary = "Get a document by ID")
    @GetMapping("/{documentId}")
    public ResponseEntity<DocumentResponse> getDocumentById(
            @PathVariable UUID documentId,
            Authentication authentication) {
        if (authentication == null || !authentication.isAuthenticated()) {
            throw new SecurityException("Need authenticated user.");
        }

        DocumentResponse document = documentService.getDocumentById(documentId);
        return ResponseEntity.ok(document);
    }

    @Operation(summary = "Delete a document")
    @DeleteMapping("/{documentId}")
    public ResponseEntity<Void> deleteDocument(
            @PathVariable UUID documentId,
            Authentication authentication) {
        if (authentication == null || !authentication.isAuthenticated()) {
            throw new SecurityException("Need authenticated user.");
        }

        documentService.deleteDocument(documentId);
        return ResponseEntity.noContent().build();
    }
}

