package uz.jahongir.biography.service;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;

import java.util.Map;

import org.junit.jupiter.api.Test;

class WeatherCodeMapperTest {

    @Test
    void mapsEverySpecifiedWeatherCode() {
        Map<Integer, WeatherCodeMapper.Condition> expected = Map.ofEntries(
                Map.entry(0, new WeatherCodeMapper.Condition("clear", "moderate")),
                Map.entry(1, new WeatherCodeMapper.Condition("clear", "moderate")),
                Map.entry(2, new WeatherCodeMapper.Condition("cloudy", "moderate")),
                Map.entry(3, new WeatherCodeMapper.Condition("cloudy", "moderate")),
                Map.entry(45, new WeatherCodeMapper.Condition("fog", "moderate")),
                Map.entry(48, new WeatherCodeMapper.Condition("fog", "moderate")),
                Map.entry(51, new WeatherCodeMapper.Condition("rain", "light")),
                Map.entry(53, new WeatherCodeMapper.Condition("rain", "moderate")),
                Map.entry(55, new WeatherCodeMapper.Condition("rain", "heavy")),
                Map.entry(56, new WeatherCodeMapper.Condition("rain", "light")),
                Map.entry(57, new WeatherCodeMapper.Condition("rain", "heavy")),
                Map.entry(61, new WeatherCodeMapper.Condition("rain", "light")),
                Map.entry(63, new WeatherCodeMapper.Condition("rain", "moderate")),
                Map.entry(65, new WeatherCodeMapper.Condition("rain", "heavy")),
                Map.entry(66, new WeatherCodeMapper.Condition("rain", "moderate")),
                Map.entry(67, new WeatherCodeMapper.Condition("rain", "heavy")),
                Map.entry(71, new WeatherCodeMapper.Condition("snow", "light")),
                Map.entry(73, new WeatherCodeMapper.Condition("snow", "moderate")),
                Map.entry(75, new WeatherCodeMapper.Condition("snow", "heavy")),
                Map.entry(77, new WeatherCodeMapper.Condition("snow", "light")),
                Map.entry(80, new WeatherCodeMapper.Condition("rain", "light")),
                Map.entry(81, new WeatherCodeMapper.Condition("rain", "moderate")),
                Map.entry(82, new WeatherCodeMapper.Condition("rain", "heavy")),
                Map.entry(85, new WeatherCodeMapper.Condition("snow", "light")),
                Map.entry(86, new WeatherCodeMapper.Condition("snow", "heavy")),
                Map.entry(95, new WeatherCodeMapper.Condition("storm", "moderate")),
                Map.entry(96, new WeatherCodeMapper.Condition("storm", "heavy")),
                Map.entry(99, new WeatherCodeMapper.Condition("storm", "heavy")));

        expected.forEach((code, condition) -> assertEquals(condition, WeatherCodeMapper.map(code)));
    }

    @Test
    void rejectsWeatherCodesNotCoveredByTheContract() {
        assertThrows(IllegalArgumentException.class, () -> WeatherCodeMapper.map(4));
    }
}