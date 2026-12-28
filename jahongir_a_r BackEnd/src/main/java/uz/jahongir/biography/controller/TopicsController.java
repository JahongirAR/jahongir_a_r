package uz.jahongir.biography.controller;

import java.util.List;

import uz.jahongir.biography.dto.TopicDto;
import uz.jahongir.biography.service.TopicsService;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/topics")
public class TopicsController {

    private final TopicsService topicsService;

    public TopicsController(TopicsService topicsService) {
        this.topicsService = topicsService;
    }

    @GetMapping
    public List<TopicDto> getTopics() {
        return topicsService.getTopics();
    }
}