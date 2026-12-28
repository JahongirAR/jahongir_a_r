package uz.jahongir.biography.service;

import java.io.IOException;
import java.io.InputStream;
import java.util.List;

import com.fasterxml.jackson.databind.JavaType;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.springframework.core.io.ClassPathResource;
import org.springframework.stereotype.Component;

@Component
public class JsonDataReader {

    private final ObjectMapper objectMapper;

    public JsonDataReader(ObjectMapper objectMapper) {
        this.objectMapper = objectMapper;
    }

    public <T> T readObject(String fileName, Class<T> type) {
        try (InputStream input = resource(fileName)) {
            return objectMapper.readValue(input, type);
        } catch (IOException exception) {
            throw new IllegalStateException("JSON ma'lumotni o'qib bo'lmadi: " + fileName, exception);
        }
    }

    public <T> List<T> readList(String fileName, Class<T> elementType) {
        JavaType listType = objectMapper.getTypeFactory().constructCollectionType(List.class, elementType);
        try (InputStream input = resource(fileName)) {
            return objectMapper.readValue(input, listType);
        } catch (IOException exception) {
            throw new IllegalStateException("JSON ma'lumotni o'qib bo'lmadi: " + fileName, exception);
        }
    }

    private InputStream resource(String fileName) throws IOException {
        return new ClassPathResource("data/" + fileName).getInputStream();
    }
}