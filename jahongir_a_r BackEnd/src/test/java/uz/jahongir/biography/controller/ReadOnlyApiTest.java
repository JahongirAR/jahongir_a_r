package uz.jahongir.biography.controller;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.content;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.header;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.HttpHeaders;
import org.springframework.test.web.servlet.MockMvc;

@SpringBootTest(properties = "app.cors.allowed-origin=http://localhost:3000")
@AutoConfigureMockMvc
class ReadOnlyApiTest {

    @Autowired
    private MockMvc mockMvc;

    @Test
    void servesAllLocalSectionsAsJson() throws Exception {
        mockMvc.perform(get("/api/about"))
                .andExpect(status().isOk())
                .andExpect(content().contentTypeCompatibleWith("application/json"))
                .andExpect(jsonPath("$.name").value("Jahongir Abduvahobov"));
        mockMvc.perform(get("/api/education"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].major").value("Axborot xavfsizligi"));
        mockMvc.perform(get("/api/hobbies"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].title").value("Recurve kamondan o‘q otish"));
        mockMvc.perform(get("/api/programming"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.languages[0]").value("Java"))
                .andExpect(jsonPath("$.ctf.team").value("NetForce"));
        mockMvc.perform(get("/api/topics"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].title").value("Etik xakerlik"));
        mockMvc.perform(get("/api/books"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].author").value("TODO"));
        mockMvc.perform(get("/api/cities"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].id").value("nukus"))
                .andExpect(jsonPath("$[0].latitude").doesNotExist());
    }

    @Test
    void reportsUnknownWeatherCityUsingTheCommonErrorFormat() throws Exception {
        mockMvc.perform(get("/api/weather").param("city", "unknown"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.status").value(400))
                .andExpect(jsonPath("$.message").value("Noma’lum shahar: unknown"))
                .andExpect(jsonPath("$.timestamp").exists());
    }

    @Test
    void rejectsNonGetRequestsUsingTheCommonErrorFormat() throws Exception {
        mockMvc.perform(org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post("/api/about"))
                .andExpect(status().isMethodNotAllowed())
                .andExpect(jsonPath("$.status").value(405))
                .andExpect(jsonPath("$.message").value("Faqat GET so‘rovlariga ruxsat berilgan."));
    }

    @Test
    void allowsCorsOnlyForConfiguredFrontendOrigin() throws Exception {
        mockMvc.perform(get("/api/about").header(HttpHeaders.ORIGIN, "http://localhost:3000"))
                .andExpect(status().isOk())
                .andExpect(header().string(HttpHeaders.ACCESS_CONTROL_ALLOW_ORIGIN, "http://localhost:3000"));
        mockMvc.perform(get("/api/about").header(HttpHeaders.ORIGIN, "https://unapproved.example"))
                .andExpect(status().isForbidden());
    }
}