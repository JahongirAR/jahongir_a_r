package uz.jahongir.biography.service;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.springframework.test.web.client.match.MockRestRequestMatchers.header;
import static org.springframework.test.web.client.match.MockRestRequestMatchers.method;
import static org.springframework.test.web.client.match.MockRestRequestMatchers.requestTo;
import static org.springframework.test.web.client.response.MockRestResponseCreators.withSuccess;

import org.junit.jupiter.api.Test;
import org.springframework.http.HttpMethod;
import org.springframework.http.MediaType;
import org.springframework.test.web.client.MockRestServiceServer;
import org.springframework.web.client.RestClient;

class GitHubReposClientTest {

    @Test
    void filtersForksAndUsesConfiguredToken() {
        RestClient.Builder builder = RestClient.builder();
        MockRestServiceServer server = MockRestServiceServer.bindTo(builder).build();
        server.expect(requestTo("https://api.github.com/users/JahongirAR/repos?per_page=100&sort=updated"))
                .andExpect(method(HttpMethod.GET))
                .andExpect(header("Authorization", "Bearer test-token"))
                .andRespond(withSuccess("""
                        [
                          {"name":"classic_crypto","description":null,"language":"Java","stargazers_count":2,
                           "html_url":"https://github.com/JahongirAR/classic_crypto","updated_at":"2025-01-01T00:00:00Z","fork":false},
                          {"name":"upstream-copy","description":"fork","language":"Java","stargazers_count":0,
                           "html_url":"https://github.com/JahongirAR/upstream-copy","updated_at":"2025-01-01T00:00:00Z","fork":true}
                        ]
                        """, MediaType.APPLICATION_JSON));

        var repos = new GitHubReposClient(builder, "test-token").fetchRepos();

        assertEquals(1, repos.size());
        assertEquals("classic_crypto", repos.getFirst().name());
        server.verify();
    }
}