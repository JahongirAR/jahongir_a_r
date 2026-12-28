package uz.jahongir.biography.service;

import java.time.Clock;
import java.time.Duration;
import java.time.Instant;
import java.time.ZoneId;
import java.time.format.DateTimeFormatter;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

import uz.jahongir.biography.dto.CityDto;
import uz.jahongir.biography.dto.CurrentWeatherDto;
import uz.jahongir.biography.dto.DailyWeatherDto;
import uz.jahongir.biography.dto.WeatherDto;
import uz.jahongir.biography.exception.ServiceUnavailableException;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestClientException;

@Service
public class WeatherService {

    private static final Duration CACHE_TTL = Duration.ofMinutes(15);
    private static final ZoneId TASHKENT_ZONE = ZoneId.of("Asia/Tashkent");
    private static final DateTimeFormatter UPDATED_AT_FORMAT = DateTimeFormatter.ofPattern("yyyy-MM-dd'T'HH:mm:ssXXX");

    private final CitiesService citiesService;
    private final WeatherSource weatherSource;
    private final Clock clock;
    private final Map<String, CachedWeather> cache = new HashMap<>();

    public WeatherService(CitiesService citiesService, WeatherSource weatherSource, Clock clock) {
        this.citiesService = citiesService;
        this.weatherSource = weatherSource;
        this.clock = clock;
    }

    public synchronized WeatherDto getWeather(String cityId) {
        CityLocation city = citiesService.getLocation(cityId);
        CachedWeather cached = cache.get(city.id());
        if (cached != null && clock.instant().isBefore(cached.cachedAt().plus(CACHE_TTL))) {
            return cached.weather();
        }

        try {
            WeatherDto weather = toWeatherDto(city, weatherSource.fetchWeather(city));
            cache.put(city.id(), new CachedWeather(weather, clock.instant()));
            return weather;
        } catch (RestClientException | IllegalArgumentException exception) {
            if (cached != null) {
                return cached.weather();
            }
            throw new ServiceUnavailableException("Ob-havo ma’lumotini hozir olib bo‘lmadi.");
        }
    }

    private WeatherDto toWeatherDto(CityLocation city, OpenMeteoResponse response) {
        if (response == null || response.current() == null || response.daily() == null) {
            throw new IllegalArgumentException("Open-Meteo javobi to‘liq emas.");
        }

        OpenMeteoResponse.Current current = response.current();
        OpenMeteoResponse.Daily daily = response.daily();
        int currentWeatherCode = require(current.weatherCode());
        WeatherCodeMapper.Condition condition = WeatherCodeMapper.map(currentWeatherCode);
        List<DailyWeatherDto> forecast = dailyForecast(daily);

        return new WeatherDto(
                new CityDto(city.id(), city.name()),
                UPDATED_AT_FORMAT.format(clock.instant().atZone(TASHKENT_ZONE)),
                condition.effect(),
                condition.intensity(),
                require(current.isDay()) == 1,
                new CurrentWeatherDto(
                        require(current.temperature()),
                        require(current.apparentTemperature()),
                        require(current.relativeHumidity()),
                        require(current.windSpeed()),
                        currentWeatherCode),
                forecast);
    }

    private List<DailyWeatherDto> dailyForecast(OpenMeteoResponse.Daily daily) {
        if (daily.time() == null || daily.temperatureMin() == null || daily.temperatureMax() == null
                || daily.precipitationProbabilityMax() == null || daily.weatherCode() == null) {
            throw new IllegalArgumentException("Open-Meteo kunlik prognozi to‘liq emas.");
        }
        int size = daily.time().size();
        if (size != 5 || daily.temperatureMin().size() != size || daily.temperatureMax().size() != size
                || daily.precipitationProbabilityMax().size() != size || daily.weatherCode().size() != size) {
            throw new IllegalArgumentException("Open-Meteo kunlik prognozi noto‘g‘ri formatda.");
        }

        List<DailyWeatherDto> forecast = new ArrayList<>(size);
        for (int i = 0; i < size; i++) {
            forecast.add(new DailyWeatherDto(
                    require(daily.time().get(i)),
                    require(daily.temperatureMin().get(i)),
                    require(daily.temperatureMax().get(i)),
                    require(daily.precipitationProbabilityMax().get(i)),
                    require(daily.weatherCode().get(i))));
        }
        return List.copyOf(forecast);
    }

    private static <T> T require(T value) {
        if (value == null) {
            throw new IllegalArgumentException("Open-Meteo javobida kerakli qiymat yo‘q.");
        }
        return value;
    }

    private record CachedWeather(WeatherDto weather, Instant cachedAt) {
    }
}