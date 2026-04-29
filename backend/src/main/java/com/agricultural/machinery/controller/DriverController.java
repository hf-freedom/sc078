package com.agricultural.machinery.controller;

import com.agricultural.machinery.model.Driver;
import com.agricultural.machinery.repository.InMemoryRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/drivers")
@CrossOrigin(origins = "http://localhost:3003")
public class DriverController {
    
    @Autowired
    private InMemoryRepository repository;
    
    @GetMapping
    public List<Driver> getAllDrivers() {
        return repository.getDrivers().values().stream()
            .collect(Collectors.toList());
    }
    
    @GetMapping("/{id}")
    public ResponseEntity<Driver> getDriverById(@PathVariable Long id) {
        Driver driver = repository.getDrivers().get(id);
        if (driver != null) {
            return ResponseEntity.ok(driver);
        }
        return ResponseEntity.notFound().build();
    }
    
    @GetMapping("/status/{status}")
    public List<Driver> getDriversByStatus(@PathVariable String status) {
        return repository.getDrivers().values().stream()
            .filter(d -> status.equals(d.getStatus()))
            .collect(Collectors.toList());
    }
    
    @PostMapping
    public Driver createDriver(@RequestBody Driver driver) {
        Long id = repository.getDriverId().getAndIncrement();
        driver.setId(id);
        repository.getDrivers().put(id, driver);
        return driver;
    }
    
    @PutMapping("/{id}")
    public ResponseEntity<Driver> updateDriver(@PathVariable Long id, @RequestBody Driver driver) {
        if (!repository.getDrivers().containsKey(id)) {
            return ResponseEntity.notFound().build();
        }
        driver.setId(id);
        repository.getDrivers().put(id, driver);
        return ResponseEntity.ok(driver);
    }
    
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteDriver(@PathVariable Long id) {
        if (!repository.getDrivers().containsKey(id)) {
            return ResponseEntity.notFound().build();
        }
        repository.getDrivers().remove(id);
        return ResponseEntity.ok().build();
    }
    
    @PutMapping("/{id}/status")
    public ResponseEntity<Driver> updateStatus(@PathVariable Long id, @RequestParam String status) {
        Driver driver = repository.getDrivers().get(id);
        if (driver == null) {
            return ResponseEntity.notFound().build();
        }
        driver.setStatus(status);
        repository.getDrivers().put(id, driver);
        return ResponseEntity.ok(driver);
    }
}