package uz.jahongir.biography.service;

import org.springframework.stereotype.Component;
import org.springframework.web.client.RestClient;

@Component
public class OpenMeteoClient implements WeatherSource {

    private final RestClient restClient;

    public OpenMeteoClient(RestClient.Builder restClientBuilder) {
        this.restClient = restClientBuilder.build();
    }

    @Override
    public OpenMeteoResponse fetchWeather(CityLocation city) {
        return restClient.get()
                .uri(uriBuilder -> uriBuilder
                        .scheme("https")
                        .host("api.open-meteo.com")
                        .path("/v1/forecast")
                        .queryParam("latitude", city.latitude())
                        .queryParam("longitude", city.longitude())
                        .queryParam("timezone", "Asia/Tashkent")
                        .queryParam("forecast_days", 5)
                        .queryParam("current", "temperature_2m,apparent_temperature,relative_humidity_2m,"
                                + "wind_speed_10m,weather_code,is_day")
                        .queryParam("daily", "temperature_2m_max,temperature_2m_min,"
                                + "precipitation_probability_max,weather_code")
                        .build())
                .retrieve()
                .body(OpenMeteoResponse.class);
    }
}