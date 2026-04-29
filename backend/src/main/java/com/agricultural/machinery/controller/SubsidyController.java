package com.agricultural.machinery.controller;

import com.agricultural.machinery.model.Farmer;
import com.agricultural.machinery.model.Order;
import com.agricultural.machinery.model.Subsidy;
import com.agricultural.machinery.repository.InMemoryRepository;
import com.agricultural.machinery.service.SubsidyService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/subsidies")
@CrossOrigin(origins = "http://localhost:3003")
public class SubsidyController {
    
    @Autowired
    private SubsidyService subsidyService;
    
    @Autowired
    private InMemoryRepository repository;
    
    @GetMapping
    public List<Subsidy> getAllSubsidies() {
        return repository.getSubsidies().values().stream()
            .sorted((s1, s2) -> s2.getAppliedAt().compareTo(s1.getAppliedAt()))
            .collect(Collectors.toList());
    }
    
    @GetMapping("/{id}")
    public ResponseEntity<Subsidy> getSubsidyById(@PathVariable Long id) {
        Subsidy subsidy = repository.getSubsidies().get(id);
        if (subsidy != null) {
            return ResponseEntity.ok(subsidy);
        }
        return ResponseEntity.notFound().build();
    }
    
    @GetMapping("/status/{status}")
    public List<Subsidy> getSubsidiesByStatus(@PathVariable String status) {
        return repository.getSubsidies().values().stream()
            .filter(s -> status.equals(s.getStatus()))
            .sorted((s1, s2) -> s2.getAppliedAt().compareTo(s1.getAppliedAt()))
            .collect(Collectors.toList());
    }
    
    @PostMapping("/apply/{orderId}")
    public ResponseEntity<?> applyForSubsidy(@PathVariable Long orderId) {
        Order order = repository.getOrders().get(orderId);
        if (order == null) {
            return ResponseEntity.notFound().build();
        }
        
        Farmer farmer = repository.getFarmers().get(order.getFarmerId());
        if (farmer == null) {
            return ResponseEntity.notFound().build();
        }
        
        Subsidy subsidy = subsidyService.applyForSubsidy(order, farmer);
        return ResponseEntity.ok(subsidy);
    }
    
    @PutMapping("/{id}/review")
    public ResponseEntity<?> reviewSubsidy(@PathVariable Long id,
                                            @RequestParam boolean approved,
                                            @RequestParam(required = false) String comments) {
        Subsidy subsidy = subsidyService.reviewSubsidy(id, approved, 
            comments != null ? comments : (approved ? "审核通过" : "审核不通过"));
        
        if (subsidy == null) {
            return ResponseEntity.notFound().build();
        }
        
        return ResponseEntity.ok(subsidy);
    }
    
    @GetMapping("/check-eligibility/{farmerId}/{orderId}")
    public ResponseEntity<?> checkEligibility(@PathVariable Long farmerId, @PathVariable Long orderId) {
        Farmer farmer = repository.getFarmers().get(farmerId);
        Order order = repository.getOrders().get(orderId);
        
        if (farmer == null || order == null) {
            return ResponseEntity.notFound().build();
        }
        
        SubsidyService.SubsidyEligibility eligibility = subsidyService.checkSubsidyEligibility(farmer, order);
        return ResponseEntity.ok(eligibility);
    }
}