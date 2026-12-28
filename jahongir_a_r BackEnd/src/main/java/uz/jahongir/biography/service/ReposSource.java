package uz.jahongir.biography.service;

import java.util.List;

import uz.jahongir.biography.dto.RepoDto;

@FunctionalInterface
public interface ReposSource {

    List<RepoDto> fetchRepos();
}