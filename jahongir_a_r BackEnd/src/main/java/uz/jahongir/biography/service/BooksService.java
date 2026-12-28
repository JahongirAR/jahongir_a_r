package uz.jahongir.biography.service;

import java.util.List;

import uz.jahongir.biography.dto.BookDto;
import org.springframework.stereotype.Service;

@Service
public class BooksService {

    private final List<BookDto> books;

    public BooksService(JsonDataReader dataReader) {
        this.books = dataReader.readList("books.json", BookDto.class);
    }

    public List<BookDto> getBooks() {
        return books;
    }
}