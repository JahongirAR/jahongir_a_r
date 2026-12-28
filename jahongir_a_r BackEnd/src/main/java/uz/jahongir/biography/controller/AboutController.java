package uz.jahongir.biography.controller;

import uz.jahongir.biography.dto.AboutDto;
import uz.jahongir.biography.service.AboutService;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/about")
public class AboutController {

    private final AboutService aboutService;

    public AboutController(AboutService aboutService) {
        this.aboutService = aboutService;
    }

    @GetMapping
    public AboutDto getAbout() {
        return aboutService.getAbout();
    }
}