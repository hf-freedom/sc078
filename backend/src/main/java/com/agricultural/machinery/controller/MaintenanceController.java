package com.agricultural.machinery.controller;

import com.agricultural.machinery.model.MaintenanceTask;
import com.agricultural.machinery.service.MaintenanceService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.util.List;

@RestController
@RequestMapping("/api/maintenance")
@CrossOrigin(origins = "http://localhost:3003")
public class MaintenanceController {
    
    @Autowired
    private MaintenanceService maintenanceService;
    
    @GetMapping
    public List<MaintenanceTask> getAllTasks() {
        return maintenanceService.getAllMaintenanceTasks();
    }
    
    @GetMapping("/pending")
    public List<MaintenanceTask> getPendingTasks() {
        return maintenanceService.getPendingMaintenanceTasks();
    }
    
    @PutMapping("/{id}/start")
    public ResponseEntity<?> startMaintenance(@PathVariable Long id,
                                               @RequestParam String technician) {
        try {
            MaintenanceTask task = maintenanceService.startMaintenance(id, technician);
            return ResponseEntity.ok(task);
        } catch (IllegalArgumentException e) {
            return ResponseEntity.notFound().build();
        } catch (IllegalStateException e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }
    
    @PutMapping("/{id}/complete")
    public ResponseEntity<?> completeMaintenance(@PathVariable Long id,
                                                  @RequestParam BigDecimal cost,
                                                  @RequestParam(required = false) String notes) {
        try {
            MaintenanceTask task = maintenanceService.completeMaintenance(id, cost, 
                notes != null ? notes : "保养完成");
            return ResponseEntity.ok(task);
        } catch (IllegalArgumentException e) {
            return ResponseEntity.notFound().build();
        } catch (IllegalStateException e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }
}