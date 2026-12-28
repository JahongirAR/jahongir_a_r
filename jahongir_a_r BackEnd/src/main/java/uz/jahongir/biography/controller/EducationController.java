package uz.jahongir.biography.controller;

import java.util.List;

import uz.jahongir.biography.dto.EducationDto;
import uz.jahongir.biography.service.EducationService;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/education")
public class EducationController {

    private final EducationService educationService;

    public EducationController(EducationService educationService) {
        this.educationService = educationService;
    }

    @GetMapping
    public List<EducationDto> getEducation() {
        return educationService.getEducation();
    }
}