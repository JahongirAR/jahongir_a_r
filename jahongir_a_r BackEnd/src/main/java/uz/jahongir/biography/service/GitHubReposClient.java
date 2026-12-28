package uz.jahongir.biography.service;

import java.util.List;

import com.fasterxml.jackson.annotation.JsonProperty;
import uz.jahongir.biography.dto.RepoDto;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.ParameterizedTypeReference;
import org.springframework.stereotype.Component;
import org.springframework.web.client.RestClient;

@Component
public class GitHubReposClient implements ReposSource {

    private static final String REPOSITORIES_URL =
            "https://api.github.com/users/JahongirAR/repos?per_page=100&sort=updated";

    private final RestClient restClient;

    public GitHubReposClient(RestClient.Builder restClientBuilder, @Value("${GITHUB_TOKEN:}") String githubToken) {
        RestClient.Builder builder = restClientBuilder
                .defaultHeader("Accept", "application/vnd.github+json")
                .defaultHeader("User-Agent", "JahongirBiographyAPI");
        if (!githubToken.isBlank()) {
            builder.defaultHeader("Authorization", "Bearer " + githubToken);
        }
        this.restClient = builder.build();
    }

    @Override
    public List<RepoDto> fetchRepos() {
        List<GitHubRepo> response = restClient.get()
                .uri(REPOSITORIES_URL)
                .retrieve()
                .body(new ParameterizedTypeReference<>() {
                });
        if (response == null) {
            return List.of();
        }
        return response.stream()
                .filter(repo -> !repo.fork())
                .map(repo -> new RepoDto(repo.name(), repo.description(), repo.language(), repo.stars(),
                        repo.url(), repo.updatedAt()))
                .toList();
    }

    private record GitHubRepo(
            String name,
            String description,
            String language,
            @JsonProperty("stargazers_count") int stars,
            @JsonProperty("html_url") String url,
            @JsonProperty("updated_at") String updatedAt,
            boolean fork
    ) {
    }
}