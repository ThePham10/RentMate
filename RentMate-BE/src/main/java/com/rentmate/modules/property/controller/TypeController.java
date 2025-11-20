package com.rentmate.modules.property.controller;

import com.rentmate.modules.property.api.TypeService;
import com.rentmate.modules.property.dto.TypeResponse;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@Tag(name = "Types")
@RestController
@RequestMapping("/api/types")
@RequiredArgsConstructor
public class TypeController {

    private final TypeService typeService;

    @Operation(summary = "Get Type list")
    @GetMapping
    public ResponseEntity<List<TypeResponse>> getTypes() {
        return ResponseEntity.ok(typeService.getAllTypes());
    }
}