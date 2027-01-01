package uz.jahongir.biography.dto;

import java.util.List;

public record AboutDto(
        String name,
        String city,
        String summary,
        List<ContactDto> contacts,
        List<String> focusAreas,
        List<String> highlights
) {
}