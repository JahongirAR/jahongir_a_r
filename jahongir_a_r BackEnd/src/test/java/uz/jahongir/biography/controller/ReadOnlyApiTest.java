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
                .andExpect(jsonPath("$.name").value("Jahongir Abduvahobov"))
                .andExpect(jsonPath("$.focusAreas.length()").value(5))
                .andExpect(jsonPath("$.highlights.length()").value(4));
        mockMvc.perform(get("/api/education"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].major").value("Axborot xavfsizligi"))
                .andExpect(jsonPath("$[0].focusAreas.length()").value(6))
                .andExpect(jsonPath("$[0].skills.length()").value(4));
        mockMvc.perform(get("/api/hobbies"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].title").value("Recurve kamondan o‘q otish"))
                .andExpect(jsonPath("$[0].description").value(org.hamcrest.Matchers.containsString("aniqlik")))
                .andExpect(jsonPath("$[0].highlights.length()").value(3));
        mockMvc.perform(get("/api/programming"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.languages[0]").value("Java"))
                .andExpect(jsonPath("$.ctf.team").value("NetForce"))
                .andExpect(jsonPath("$.projects.length()").value(12))
                .andExpect(jsonPath("$.projects[0].category").value("Telegram bot"))
                .andExpect(jsonPath("$.projects[0].technologies[0]").value("Python"));
        mockMvc.perform(get("/api/topics"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].title").value("Etik xakerlik"))
                .andExpect(jsonPath("$[4].description").value(org.hamcrest.Matchers.containsString("Attribute-Based Access Control")))
                .andExpect(jsonPath("$[0].learningPath.length()").value(5))
                .andExpect(jsonPath("$[0].practiceIdeas.length()").value(2));
        mockMvc.perform(get("/api/books"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].author").value("Abdulla Qodiriy"))
                .andExpect(jsonPath("$[7].author").value("O‘tkir Hoshimov"))
                .andExpect(jsonPath("$[0].themes.length()").value(4))
                .andExpect(jsonPath("$[0].audio").value(true));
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