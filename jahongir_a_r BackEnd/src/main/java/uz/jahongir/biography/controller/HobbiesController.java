package uz.jahongir.biography.controller;

import java.util.List;

import uz.jahongir.biography.dto.HobbyDto;
import uz.jahongir.biography.service.HobbiesService;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/hobbies")
public class HobbiesController {

    private final HobbiesService hobbiesService;

    public HobbiesController(HobbiesService hobbiesService) {
        this.hobbiesService = hobbiesService;
    }

    @GetMapping
    public List<HobbyDto> getHobbies() {
        return hobbiesService.getHobbies();
    }
}