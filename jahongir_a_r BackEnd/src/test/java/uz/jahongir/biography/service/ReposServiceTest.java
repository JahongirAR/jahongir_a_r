package uz.jahongir.biography.service;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import java.time.Clock;
import java.time.Duration;
import java.time.Instant;
import java.time.ZoneId;
import java.util.List;
import java.util.concurrent.atomic.AtomicBoolean;
import java.util.concurrent.atomic.AtomicInteger;

import uz.jahongir.biography.dto.RepoDto;
import uz.jahongir.biography.exception.ServiceUnavailableException;
import org.junit.jupiter.api.Test;
import org.springframework.web.client.ResourceAccessException;

class ReposServiceTest {

    private static final RepoDto REPO = new RepoDto(
            "classic_crypto", "TODO", "Java", 2, "https://github.com/JahongirAR/classic_crypto", "2025-01-01T00:00:00Z");

    @Test
    void returnsCachedRepositoriesUntilOneHourPasses() {
        AtomicInteger fetchCount = new AtomicInteger();
        ReposSource client = () -> {
            fetchCount.incrementAndGet();
            return List.of(REPO);
        };
        MutableClock clock = new MutableClock(Instant.parse("2025-01-01T00:00:00Z"));
        ReposService service = new ReposService(client, clock);

        assertEquals(List.of(REPO), service.getRepos());
        clock.advance(Duration.ofMinutes(59));
        assertEquals(List.of(REPO), service.getRepos());
        assertEquals(1, fetchCount.get());
    }

    @Test
    void returnsLastSuccessfulCacheWhenRefreshFails() {
        AtomicBoolean fail = new AtomicBoolean();
        AtomicInteger fetchCount = new AtomicInteger();
        ReposSource client = () -> {
            fetchCount.incrementAndGet();
            if (fail.get()) {
                throw new ResourceAccessException("GitHub mavjud emas");
            }
            return List.of(REPO);
        };
        MutableClock clock = new MutableClock(Instant.parse("2025-01-01T00:00:00Z"));
        ReposService service = new ReposService(client, clock);

        assertEquals(List.of(REPO), service.getRepos());
        clock.advance(Duration.ofHours(1));
        fail.set(true);

        assertEquals(List.of(REPO), service.getRepos());
        assertEquals(2, fetchCount.get());
    }

    @Test
    void reportsUnavailableWhenGitHubFailsBeforeAnySuccessfulFetch() {
        ReposSource client = () -> {
            throw new ResourceAccessException("GitHub mavjud emas");
        };
        ReposService service = new ReposService(client, Clock.systemUTC());

        assertThrows(ServiceUnavailableException.class, service::getRepos);
    }

    private static final class MutableClock extends Clock {

        private Instant instant;

        private MutableClock(Instant instant) {
            this.instant = instant;
        }

        private void advance(Duration duration) {
            instant = instant.plus(duration);
        }

        @Override
        public ZoneId getZone() {
            return ZoneId.of("UTC");
        }

        @Override
        public Clock withZone(ZoneId zone) {
            return this;
        }

        @Override
        public Instant instant() {
            return instant;
        }
    }
}