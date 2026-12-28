package uz.jahongir.biography.service;

import java.util.List;

import uz.jahongir.biography.dto.EducationDto;
import org.springframework.stereotype.Service;

@Service
public class EducationService {

    private final List<EducationDto> education;

    public EducationService(JsonDataReader dataReader) {
        this.education = dataReader.readList("education.json", EducationDto.class);
    }

    public List<EducationDto> getEducation() {
        return education;
    }
}