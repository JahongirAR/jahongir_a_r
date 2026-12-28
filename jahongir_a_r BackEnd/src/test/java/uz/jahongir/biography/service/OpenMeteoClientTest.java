package uz.jahongir.biography.service;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.springframework.test.web.client.match.MockRestRequestMatchers.method;
import static org.springframework.test.web.client.match.MockRestRequestMatchers.queryParam;
import static org.springframework.test.web.client.match.MockRestRequestMatchers.requestTo;
import static org.springframework.test.web.client.response.MockRestResponseCreators.withSuccess;

import org.junit.jupiter.api.Test;
import org.springframework.http.HttpMethod;
import org.springframework.http.MediaType;
import org.springframework.test.web.client.MockRestServiceServer;
import org.springframework.web.client.RestClient;

class OpenMeteoClientTest {

    @Test
    void requestsFiveDaysWithContractFieldsAndMapsResponse() {
        RestClient.Builder builder = RestClient.builder();
        MockRestServiceServer server = MockRestServiceServer.bindTo(builder).build();
        server.expect(requestTo(org.hamcrest.Matchers.containsString("https://api.open-meteo.com/v1/forecast")))
                .andExpect(method(HttpMethod.GET))
                .andExpect(queryParam("latitude", "41.2995"))
                .andExpect(queryParam("longitude", "69.2401"))
                .andExpect(queryParam("timezone", "Asia/Tashkent"))
                .andExpect(queryParam("forecast_days", "5"))
                .andExpect(queryParam("current", "temperature_2m,apparent_temperature,relative_humidity_2m,"
                        + "wind_speed_10m,weather_code,is_day"))
                .andExpect(queryParam("daily", "temperature_2m_max,temperature_2m_min,"
                        + "precipitation_probability_max,weather_code"))
                .andRespond(withSuccess("""
                        {
                          "current": {
                            "temperature_2m": -2.1,
                            "apparent_temperature": -5.4,
                            "relative_humidity_2m": 80,
                            "wind_speed_10m": 9.3,
                            "weather_code": 73,
                            "is_day": 0
                          },
                          "daily": {
                            "time": ["2026-12-28", "2026-12-29", "2026-12-30", "2026-12-31", "2027-01-01"],
                            "temperature_2m_max": [1, 2, 3, 4, 5],
                            "temperature_2m_min": [-4, -3, -2, -1, 0],
                            "precipitation_probability_max": [70, 60, 50, 40, 30],
                            "weather_code": [73, 71, 0, 2, 95]
                          }
                        }
                        """, MediaType.APPLICATION_JSON));

        OpenMeteoResponse forecast = new OpenMeteoClient(builder).fetchWeather(
                new CityLocation("tashkent", "Toshkent", 41.2995, 69.2401));

        assertEquals(-2.1, forecast.current().temperature());
        assertEquals(80, forecast.current().relativeHumidity());
        assertEquals(73, forecast.daily().weatherCode().getFirst());
        server.verify();
    }
}