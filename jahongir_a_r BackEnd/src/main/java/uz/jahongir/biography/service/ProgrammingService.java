package uz.jahongir.biography.service;

import uz.jahongir.biography.dto.ProgrammingDto;
import org.springframework.stereotype.Service;

@Service
public class ProgrammingService {

    private final ProgrammingDto programming;

    public ProgrammingService(JsonDataReader dataReader) {
        this.programming = dataReader.readObject("programming.json", ProgrammingDto.class);
    }

    public ProgrammingDto getProgramming() {
        return programming;
    }
}