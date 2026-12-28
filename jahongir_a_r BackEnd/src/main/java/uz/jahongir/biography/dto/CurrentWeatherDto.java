package uz.jahongir.biography.dto;

public record CurrentWeatherDto(
        Double temperature,
        Double feelsLike,
        Integer humidity,
        Double windSpeed,
        Integer weatherCode
) {
}