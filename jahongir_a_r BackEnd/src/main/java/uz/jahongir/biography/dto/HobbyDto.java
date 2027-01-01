package uz.jahongir.biography.dto;

import java.util.List;

public record HobbyDto(
        String title,
        String description,
        String category,
        List<String> relatedTopics,
        List<String> highlights
) {
}