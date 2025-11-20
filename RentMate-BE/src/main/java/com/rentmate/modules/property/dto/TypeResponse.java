package com.rentmate.modules.property.dto;

import com.rentmate.modules.property.internal.model.Type;
import lombok.AllArgsConstructor;
import lombok.Data;

@Data
@AllArgsConstructor
public class TypeResponse {
    private Integer id;
    private String name;

    public static TypeResponse fromType(Type type) {
        return new TypeResponse(type.getId(), type.getName().name());
    }
}