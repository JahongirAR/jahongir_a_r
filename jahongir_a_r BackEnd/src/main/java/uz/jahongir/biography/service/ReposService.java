package uz.jahongir.biography.service;

import java.time.Clock;
import java.time.Duration;
import java.time.Instant;
import java.util.List;

import uz.jahongir.biography.dto.RepoDto;
import uz.jahongir.biography.exception.ServiceUnavailableException;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestClientException;

@Service
public class ReposService {

    private static final Duration CACHE_TTL = Duration.ofHours(1);

    private final ReposSource gitHubReposClient;
    private final Clock clock;
    private List<RepoDto> cachedRepos;
    private Instant cachedAt;

    public ReposService(ReposSource gitHubReposClient, Clock clock) {
        this.gitHubReposClient = gitHubReposClient;
        this.clock = clock;
    }

    public synchronized List<RepoDto> getRepos() {
        Instant now = clock.instant();
        if (cachedAt != null && now.isBefore(cachedAt.plus(CACHE_TTL))) {
            return cachedRepos;
        }

        try {
            List<RepoDto> fetchedRepos = gitHubReposClient.fetchRepos();
            List<RepoDto> freshRepos = fetchedRepos == null ? List.of() : List.copyOf(fetchedRepos);
            cachedRepos = freshRepos;
            cachedAt = clock.instant();
        } catch (RestClientException exception) {
            if (cachedRepos != null) {
                return cachedRepos;
            }
            throw new ServiceUnavailableException("GitHub repolarini hozir olib bo‘lmadi.");
        }
        return cachedRepos;
    }
}