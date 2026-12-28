package uz.jahongir.biography.dto;

public record DailyWeatherDto(
        String date,
        Double min,
        Double max,
        Integer precipitationProbability,
        Integer weatherCode
) {
}