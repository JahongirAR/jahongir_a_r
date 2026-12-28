package uz.jahongir.biography.dto;

import java.util.List;

import com.fasterxml.jackson.annotation.JsonProperty;

public record WeatherDto(
        CityDto city,
        String updatedAt,
        String effect,
        String intensity,
        @JsonProperty("isDay") boolean isDay,
        CurrentWeatherDto current,
        List<DailyWeatherDto> daily
) {
}