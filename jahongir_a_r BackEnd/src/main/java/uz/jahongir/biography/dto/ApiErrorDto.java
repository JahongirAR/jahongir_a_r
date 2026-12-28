package uz.jahongir.biography.dto;

public record ApiErrorDto(int status, String message, String timestamp) {
}