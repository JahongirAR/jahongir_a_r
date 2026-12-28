package uz.jahongir.biography.controller;

import java.util.List;

import uz.jahongir.biography.dto.RepoDto;
import uz.jahongir.biography.service.ReposService;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/repos")
public class ReposController {

    private final ReposService reposService;

    public ReposController(ReposService reposService) {
        this.reposService = reposService;
    }

    @GetMapping
    public List<RepoDto> getRepos() {
        return reposService.getRepos();
    }
}