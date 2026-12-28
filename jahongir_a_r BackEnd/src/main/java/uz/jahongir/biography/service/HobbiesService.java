package uz.jahongir.biography.service;

import java.util.List;

import uz.jahongir.biography.dto.HobbyDto;
import org.springframework.stereotype.Service;

@Service
public class HobbiesService {

    private final List<HobbyDto> hobbies;

    public HobbiesService(JsonDataReader dataReader) {
        this.hobbies = dataReader.readList("hobbies.json", HobbyDto.class);
    }

    public List<HobbyDto> getHobbies() {
        return hobbies;
    }
}