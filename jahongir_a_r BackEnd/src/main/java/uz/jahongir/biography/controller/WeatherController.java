package uz.jahongir.biography.controller;

import uz.jahongir.biography.dto.WeatherDto;
import uz.jahongir.biography.service.WeatherService;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/weather")
public class WeatherController {

    private final WeatherService weatherService;

    public WeatherController(WeatherService weatherService) {
        this.weatherService = weatherService;
    }

    @GetMapping
    public WeatherDto getWeather(@RequestParam(defaultValue = "tashkent") String city) {
        return weatherService.getWeather(city);
    }
}