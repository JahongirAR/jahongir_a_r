package uz.jahongir.biography.model;

import java.util.List;

public final class ApiModels {

    private ApiModels() {
    }

    public record Contact(String label, String url) {
    }

    public record About(String name, String city, String summary, List<Contact> contacts) {
    }

    public record Education(String place, String major, String group, String year) {
    }

    public record Hobby(String title, String description) {
    }

    public record Topic(String title, String description) {
    }

    public record Book(String title, String author, String note) {
    }

    public record Project(String name, String description, String url) {
    }

    public record Ctf(String team, List<String> events, List<String> areas) {
    }

    public record Programming(
            List<String> languages,
            List<String> technologies,
            List<String> tools,
            List<Project> projects,
            Ctf ctf
    ) {
    }

    public record Repo(
            String name,
            String description,
            String language,
            int stars,
            String url,
            String updatedAt
    ) {
    }
}