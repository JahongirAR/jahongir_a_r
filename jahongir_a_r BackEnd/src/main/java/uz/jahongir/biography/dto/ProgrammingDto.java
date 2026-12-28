package uz.jahongir.biography.dto;

import java.util.List;

public record ProgrammingDto(
        List<String> languages,
        List<String> technologies,
        List<String> tools,
        List<ProjectDto> projects,
        CtfDto ctf
) {
}