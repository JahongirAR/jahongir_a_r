package uz.jahongir.biography.service;

import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.function.Function;
import java.util.stream.Collectors;

import uz.jahongir.biography.dto.CityDto;
import uz.jahongir.biography.exception.BadRequestException;
import org.springframework.stereotype.Service;

@Service
public class CitiesService {

    private final List<CityLocation> cityLocations;
    private final Map<String, CityLocation> citiesById;

    public CitiesService(JsonDataReader dataReader) {
        this.cityLocations = List.copyOf(dataReader.readList("cities.json", CityLocation.class));
        this.citiesById = cityLocations.stream().collect(Collectors.toUnmodifiableMap(
                city -> normalize(city.id()), Function.identity()));
    }

    public List<CityDto> getCities() {
        return cityLocations.stream().map(CityLocation::toDto).toList();
    }

    public CityLocation getLocation(String cityId) {
        String normalizedId = normalize(cityId == null ? "tashkent" : cityId);
        CityLocation city = citiesById.get(normalizedId);
        if (city == null) {
            throw new BadRequestException("Noma’lum shahar: " + cityId);
        }
        return city;
    }

    private static String normalize(String value) {
        return value.trim().toLowerCase(Locale.ROOT);
    }
}