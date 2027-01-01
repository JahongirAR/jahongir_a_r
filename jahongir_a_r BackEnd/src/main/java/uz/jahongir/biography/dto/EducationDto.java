package uz.jahongir.biography.dto;

import java.util.List;

public record EducationDto(
        String place,
        String major,
        String group,
        String year,
        String overview,
        List<String> focusAreas,
        List<String> skills
) {
}