package com.smartlibrary.service;

import com.smartlibrary.dto.EntityDTOs;
import com.smartlibrary.entity.Category;
import com.smartlibrary.exception.ResourceNotFoundException;
import com.smartlibrary.repository.CategoryRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class CategoryService {

    private final CategoryRepository categoryRepository;

    public List<EntityDTOs.CategoryDTO> getAllCategories() {
        return categoryRepository.findAll().stream()
                .map(c -> EntityDTOs.CategoryDTO.builder()
                        .id(c.getId())
                        .name(c.getName())
                        .description(c.getDescription())
                        .build())
                .collect(Collectors.toList());
    }

    public EntityDTOs.CategoryDTO createCategory(EntityDTOs.CategoryDTO dto) {
        Category category = Category.builder()
                .name(dto.getName())
                .description(dto.getDescription())
                .build();
        Category saved = categoryRepository.save(category);
        return EntityDTOs.CategoryDTO.builder()
                .id(saved.getId())
                .name(saved.getName())
                .description(saved.getDescription())
                .build();
    }

    public void deleteCategory(Long id) {
        Category category = categoryRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Category not found"));
        categoryRepository.delete(category);
    }
}
