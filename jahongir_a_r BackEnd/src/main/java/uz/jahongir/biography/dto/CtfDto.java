package uz.jahongir.biography.dto;

import java.util.List;

public record CtfDto(String team, List<String> events, List<String> areas) {
}