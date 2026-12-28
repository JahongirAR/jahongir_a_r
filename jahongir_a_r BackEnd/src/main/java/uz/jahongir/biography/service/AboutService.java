package uz.jahongir.biography.service;

import uz.jahongir.biography.dto.AboutDto;
import org.springframework.stereotype.Service;

@Service
public class AboutService {

    private final AboutDto about;

    public AboutService(JsonDataReader dataReader) {
        this.about = dataReader.readObject("about.json", AboutDto.class);
    }

    public AboutDto getAbout() {
        return about;
    }
}