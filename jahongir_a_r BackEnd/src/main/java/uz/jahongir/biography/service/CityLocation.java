package uz.jahongir.biography.service;

import uz.jahongir.biography.dto.CityDto;

public record CityLocation(String id, String name, double latitude, double longitude) {

    public CityDto toDto() {
        return new CityDto(id, name);
    }
}