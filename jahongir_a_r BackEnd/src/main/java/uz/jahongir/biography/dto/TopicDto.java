package uz.jahongir.biography.dto;

import java.util.List;

public record TopicDto(
        String title,
        String description,
        String category,
        List<String> concepts,
        List<String> learningPath,
        List<String> practiceIdeas
) {
}