package uz.jahongir.biography.service;

import java.util.List;

import com.fasterxml.jackson.annotation.JsonProperty;

public record OpenMeteoResponse(Current current, Daily daily) {

    public record Current(
            @JsonProperty("temperature_2m") Double temperature,
            @JsonProperty("apparent_temperature") Double apparentTemperature,
            @JsonProperty("relative_humidity_2m") Integer relativeHumidity,
            @JsonProperty("wind_speed_10m") Double windSpeed,
            @JsonProperty("weather_code") Integer weatherCode,
            @JsonProperty("is_day") Integer isDay
    ) {
    }

    public record Daily(
            List<String> time,
            @JsonProperty("temperature_2m_max") List<Double> temperatureMax,
            @JsonProperty("temperature_2m_min") List<Double> temperatureMin,
            @JsonProperty("precipitation_probability_max") List<Integer> precipitationProbabilityMax,
            @JsonProperty("weather_code") List<Integer> weatherCode
    ) {
    }
}