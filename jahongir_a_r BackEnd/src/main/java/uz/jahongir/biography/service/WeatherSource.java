package uz.jahongir.biography.service;

@FunctionalInterface
public interface WeatherSource {

    OpenMeteoResponse fetchWeather(CityLocation city);
}