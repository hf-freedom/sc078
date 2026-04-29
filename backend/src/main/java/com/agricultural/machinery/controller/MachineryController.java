package com.agricultural.machinery.controller;

import com.agricultural.machinery.model.Machinery;
import com.agricultural.machinery.repository.InMemoryRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/machinery")
@CrossOrigin(origins = "http://localhost:3003")
public class MachineryController {
    
    @Autowired
    private InMemoryRepository repository;
    
    @GetMapping
    public List<Machinery> getAllMachinery() {
        return repository.getMachineries().values().stream()
            .collect(Collectors.toList());
    }
    
    @GetMapping("/{id}")
    public ResponseEntity<Machinery> getMachineryById(@PathVariable Long id) {
        Machinery machinery = repository.getMachineries().get(id);
        if (machinery != null) {
            return ResponseEntity.ok(machinery);
        }
        return ResponseEntity.notFound().build();
    }
    
    @GetMapping("/status/{status}")
    public List<Machinery> getMachineryByStatus(@PathVariable String status) {
        return repository.getMachineries().values().stream()
            .filter(m -> status.equals(m.getStatus()))
            .collect(Collectors.toList());
    }
    
    @PostMapping
    public Machinery createMachinery(@RequestBody Machinery machinery) {
        Long id = repository.getMachineryId().getAndIncrement();
        machinery.setId(id);
        repository.getMachineries().put(id, machinery);
        return machinery;
    }
    
    @PutMapping("/{id}")
    public ResponseEntity<Machinery> updateMachinery(@PathVariable Long id, @RequestBody Machinery machinery) {
        if (!repository.getMachineries().containsKey(id)) {
            return ResponseEntity.notFound().build();
        }
        machinery.setId(id);
        repository.getMachineries().put(id, machinery);
        return ResponseEntity.ok(machinery);
    }
    
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteMachinery(@PathVariable Long id) {
        if (!repository.getMachineries().containsKey(id)) {
            return ResponseEntity.notFound().build();
        }
        repository.getMachineries().remove(id);
        return ResponseEntity.ok().build();
    }
    
    @PutMapping("/{id}/status")
    public ResponseEntity<Machinery> updateStatus(@PathVariable Long id, @RequestParam String status) {
        Machinery machinery = repository.getMachineries().get(id);
        if (machinery == null) {
            return ResponseEntity.notFound().build();
        }
        machinery.setStatus(status);
        repository.getMachineries().put(id, machinery);
        return ResponseEntity.ok(machinery);
    }
}