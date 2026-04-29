package com.agricultural.machinery.controller;

import com.agricultural.machinery.model.Farmer;
import com.agricultural.machinery.repository.InMemoryRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/farmers")
@CrossOrigin(origins = "http://localhost:3003")
public class FarmerController {
    
    @Autowired
    private InMemoryRepository repository;
    
    @GetMapping
    public List<Farmer> getAllFarmers() {
        return repository.getFarmers().values().stream()
            .collect(Collectors.toList());
    }
    
    @GetMapping("/{id}")
    public ResponseEntity<Farmer> getFarmerById(@PathVariable Long id) {
        Farmer farmer = repository.getFarmers().get(id);
        if (farmer != null) {
            return ResponseEntity.ok(farmer);
        }
        return ResponseEntity.notFound().build();
    }
    
    @PostMapping
    public Farmer createFarmer(@RequestBody Farmer farmer) {
        Long id = repository.getFarmerId().getAndIncrement();
        farmer.setId(id);
        repository.getFarmers().put(id, farmer);
        return farmer;
    }
    
    @PutMapping("/{id}")
    public ResponseEntity<Farmer> updateFarmer(@PathVariable Long id, @RequestBody Farmer farmer) {
        if (!repository.getFarmers().containsKey(id)) {
            return ResponseEntity.notFound().build();
        }
        farmer.setId(id);
        repository.getFarmers().put(id, farmer);
        return ResponseEntity.ok(farmer);
    }
    
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteFarmer(@PathVariable Long id) {
        if (!repository.getFarmers().containsKey(id)) {
            return ResponseEntity.notFound().build();
        }
        repository.getFarmers().remove(id);
        return ResponseEntity.ok().build();
    }
    
    @PutMapping("/{id}/certification")
    public ResponseEntity<Farmer> updateCertification(@PathVariable Long id, @RequestParam String status) {
        Farmer farmer = repository.getFarmers().get(id);
        if (farmer == null) {
            return ResponseEntity.notFound().build();
        }
        farmer.setCertificationStatus(status);
        repository.getFarmers().put(id, farmer);
        return ResponseEntity.ok(farmer);
    }
    
    @PutMapping("/{id}/subsidy-eligibility")
    public ResponseEntity<Farmer> updateSubsidyEligibility(@PathVariable Long id, @RequestParam String eligibility) {
        Farmer farmer = repository.getFarmers().get(id);
        if (farmer == null) {
            return ResponseEntity.notFound().build();
        }
        farmer.setSubsidyEligibility(eligibility);
        repository.getFarmers().put(id, farmer);
        return ResponseEntity.ok(farmer);
    }
}