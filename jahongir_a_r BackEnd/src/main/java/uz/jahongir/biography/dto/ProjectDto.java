package uz.jahongir.biography.dto;

import java.util.List;

public record ProjectDto(
        String name,
        String description,
        String url,
        String category,
        List<String> technologies
) {
}