package uz.jahongir.biography.controller;

import java.util.List;

import uz.jahongir.biography.dto.CityDto;
import uz.jahongir.biography.service.CitiesService;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/cities")
public class CitiesController {

    private final CitiesService citiesService;

    public CitiesController(CitiesService citiesService) {
        this.citiesService = citiesService;
    }

    @GetMapping
    public List<CityDto> getCities() {
        return citiesService.getCities();
    }
}