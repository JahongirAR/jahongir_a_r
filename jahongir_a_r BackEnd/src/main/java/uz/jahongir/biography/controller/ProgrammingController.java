package uz.jahongir.biography.controller;

import uz.jahongir.biography.dto.ProgrammingDto;
import uz.jahongir.biography.service.ProgrammingService;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/programming")
public class ProgrammingController {

    private final ProgrammingService programmingService;

    public ProgrammingController(ProgrammingService programmingService) {
        this.programmingService = programmingService;
    }

    @GetMapping
    public ProgrammingDto getProgramming() {
        return programmingService.getProgramming();
    }
}