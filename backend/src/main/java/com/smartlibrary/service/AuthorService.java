package com.smartlibrary.service;

import com.smartlibrary.dto.EntityDTOs;
import com.smartlibrary.entity.Author;
import com.smartlibrary.exception.ResourceNotFoundException;
import com.smartlibrary.repository.AuthorRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class AuthorService {

    private final AuthorRepository authorRepository;

    public List<EntityDTOs.AuthorDTO> getAllAuthors() {
        return authorRepository.findAll().stream()
                .map(a -> EntityDTOs.AuthorDTO.builder()
                        .id(a.getId())
                        .name(a.getName())
                        .biography(a.getBiography())
                        .build())
                .collect(Collectors.toList());
    }

    public EntityDTOs.AuthorDTO createAuthor(EntityDTOs.AuthorDTO dto) {
        Author author = Author.builder()
                .name(dto.getName())
                .biography(dto.getBiography())
                .build();
        Author saved = authorRepository.save(author);
        return EntityDTOs.AuthorDTO.builder()
                .id(saved.getId())
                .name(saved.getName())
                .biography(saved.getBiography())
                .build();
    }

    public void deleteAuthor(Long id) {
        Author author = authorRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Author not found"));
        authorRepository.delete(author);
    }
}
