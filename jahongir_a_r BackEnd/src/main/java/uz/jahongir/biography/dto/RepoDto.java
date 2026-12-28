package uz.jahongir.biography.dto;

public record RepoDto(
        String name,
        String description,
        String language,
        int stars,
        String url,
        String updatedAt
) {
}