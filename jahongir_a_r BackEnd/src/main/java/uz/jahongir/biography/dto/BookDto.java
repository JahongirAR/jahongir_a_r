package uz.jahongir.biography.dto;

import java.util.List;

public record BookDto(
        String title,
        String author,
        String note,
        String genre,
        String summary,
        List<String> themes,
        boolean audio
) {
}