package uz.jahongir.biography.service;

import java.util.List;

import uz.jahongir.biography.dto.TopicDto;
import org.springframework.stereotype.Service;

@Service
public class TopicsService {

    private final List<TopicDto> topics;

    public TopicsService(JsonDataReader dataReader) {
        this.topics = dataReader.readList("topics.json", TopicDto.class);
    }

    public List<TopicDto> getTopics() {
        return topics;
    }
}