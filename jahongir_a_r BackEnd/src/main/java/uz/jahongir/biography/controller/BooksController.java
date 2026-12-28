package uz.jahongir.biography.controller;

import java.util.List;

import uz.jahongir.biography.dto.BookDto;
import uz.jahongir.biography.service.BooksService;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/books")
public class BooksController {

    private final BooksService booksService;

    public BooksController(BooksService booksService) {
        this.booksService = booksService;
    }

    @GetMapping
    public List<BookDto> getBooks() {
        return booksService.getBooks();
    }
}