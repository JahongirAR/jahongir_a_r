package uz.jahongir.biography.service;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import java.time.Clock;
import java.time.Duration;
import java.time.Instant;
import java.time.ZoneId;
import java.util.List;
import java.util.concurrent.atomic.AtomicBoolean;
import java.util.concurrent.atomic.AtomicInteger;

import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.Test;
import org.springframework.web.client.ResourceAccessException;
import uz.jahongir.biography.dto.WeatherDto;
import uz.jahongir.biography.exception.ServiceUnavailableException;

class WeatherServiceTest {

    private static final OpenMeteoResponse FORECAST = new OpenMeteoResponse(
            new OpenMeteoResponse.Current(12.0, 10.0, 65, 3.2, 1, 1),
            new OpenMeteoResponse.Daily(
                    List.of("2026-12-28", "2026-12-29", "2026-12-30", "2026-12-31", "2027-01-01"),
                    List.of(8.0, 7.0, 6.0, 5.0, 4.0),
                    List.of(14.0, 13.0, 12.0, 11.0, 10.0),
                    List.of(0, 10, 20, 30, 40),
                    List.of(1, 2, 3, 45, 48)));

    @Test
    void returnsLastWeatherCacheWhenRefreshFails() {
        AtomicBoolean fail = new AtomicBoolean();
        AtomicInteger fetchCount = new AtomicInteger();
        WeatherSource source = city -> {
            fetchCount.incrementAndGet();
            if (fail.get()) {
                throw new ResourceAccessException("Open-Meteo mavjud emas");
            }
            return FORECAST;
        };
        MutableClock clock = new MutableClock(Instant.parse("2026-12-28T13:00:00Z"));
        WeatherService service = new WeatherService(citiesService(), source, clock);

        WeatherDto cachedWeather = service.getWeather("tashkent");
        clock.advance(Duration.ofMinutes(15));
        fail.set(true);

        assertEquals(cachedWeather, service.getWeather("tashkent"));
        assertEquals(2, fetchCount.get());
    }

    @Test
    void returnsServiceUnavailableWhenNoWeatherCacheExists() {
        WeatherSource source = city -> {
            throw new ResourceAccessException("Open-Meteo mavjud emas");
        };
        WeatherService service = new WeatherService(citiesService(), source, Clock.systemUTC());

        assertThrows(ServiceUnavailableException.class, () -> service.getWeather("tashkent"));
    }

    private static CitiesService citiesService() {
        return new CitiesService(new JsonDataReader(new ObjectMapper()));
    }

    private static final class MutableClock extends Clock {

        private Instant instant;

        private MutableClock(Instant instant) {
            this.instant = instant;
        }

        private void advance(Duration duration) {
            instant = instant.plus(duration);
        }

        @Override
        public ZoneId getZone() {
            return ZoneId.of("UTC");
        }

        @Override
        public Clock withZone(ZoneId zone) {
            return this;
        }

        @Override
        public Instant instant() {
            return instant;
        }
    }
}