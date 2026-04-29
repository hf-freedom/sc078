package com.agricultural.machinery.controller;

import com.agricultural.machinery.model.RepairOrder;
import com.agricultural.machinery.service.RepairService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.util.List;

@RestController
@RequestMapping("/api/repairs")
@CrossOrigin(origins = "http://localhost:3003")
public class RepairController {
    
    @Autowired
    private RepairService repairService;
    
    @GetMapping
    public List<RepairOrder> getAllRepairs() {
        return repairService.getAllRepairOrders();
    }
    
    @GetMapping("/open")
    public List<RepairOrder> getOpenRepairs() {
        return repairService.getOpenRepairOrders();
    }
    
    @GetMapping("/{id}")
    public ResponseEntity<RepairOrder> getRepairById(@PathVariable Long id) {
        RepairOrder repair = repairService.getRepairOrderById(id);
        if (repair != null) {
            return ResponseEntity.ok(repair);
        }
        return ResponseEntity.notFound().build();
    }
    
    @PutMapping("/{id}/assign")
    public ResponseEntity<?> assignTechnician(@PathVariable Long id,
                                               @RequestParam String technician) {
        try {
            RepairOrder repair = repairService.assignTechnician(id, technician);
            return ResponseEntity.ok(repair);
        } catch (IllegalArgumentException e) {
            return ResponseEntity.notFound().build();
        } catch (IllegalStateException e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }
    
    @PutMapping("/{id}/start")
    public ResponseEntity<?> startRepair(@PathVariable Long id) {
        try {
            RepairOrder repair = repairService.startRepair(id);
            return ResponseEntity.ok(repair);
        } catch (IllegalArgumentException e) {
            return ResponseEntity.notFound().build();
        } catch (IllegalStateException e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }
    
    @PutMapping("/{id}/complete")
    public ResponseEntity<?> completeRepair(@PathVariable Long id,
                                             @RequestParam(required = false) BigDecimal partsCost,
                                             @RequestParam(required = false) BigDecimal laborCost,
                                             @RequestParam(required = false) List<String> partsReplaced,
                                             @RequestParam(required = false) String notes,
                                             @RequestParam(required = false) String rootCause) {
        try {
            if (partsCost == null) partsCost = BigDecimal.ZERO;
            if (laborCost == null) laborCost = BigDecimal.ZERO;
            if (notes == null) notes = "维修完成";
            if (rootCause == null) rootCause = "未知原因";
            
            RepairOrder repair = repairService.completeRepair(
                id, partsCost, laborCost, partsReplaced, notes, rootCause
            );
            return ResponseEntity.ok(repair);
        } catch (IllegalArgumentException e) {
            return ResponseEntity.notFound().build();
        } catch (IllegalStateException e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }
}