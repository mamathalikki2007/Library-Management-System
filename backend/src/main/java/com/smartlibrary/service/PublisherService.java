package com.smartlibrary.service;

import com.smartlibrary.dto.EntityDTOs;
import com.smartlibrary.entity.Publisher;
import com.smartlibrary.exception.ResourceNotFoundException;
import com.smartlibrary.repository.PublisherRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class PublisherService {

    private final PublisherRepository publisherRepository;

    public List<EntityDTOs.PublisherDTO> getAllPublishers() {
        return publisherRepository.findAll().stream()
                .map(p -> EntityDTOs.PublisherDTO.builder()
                        .id(p.getId())
                        .name(p.getName())
                        .address(p.getAddress())
                        .build())
                .collect(Collectors.toList());
    }

    public EntityDTOs.PublisherDTO createPublisher(EntityDTOs.PublisherDTO dto) {
        Publisher publisher = Publisher.builder()
                .name(dto.getName())
                .address(dto.getAddress())
                .build();
        Publisher saved = publisherRepository.save(publisher);
        return EntityDTOs.PublisherDTO.builder()
                .id(saved.getId())
                .name(saved.getName())
                .address(saved.getAddress())
                .build();
    }

    public void deletePublisher(Long id) {
        Publisher publisher = publisherRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Publisher not found"));
        publisherRepository.delete(publisher);
    }
}
