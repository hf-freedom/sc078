package com.agricultural.machinery.service;

import com.agricultural.machinery.model.*;
import com.agricultural.machinery.repository.InMemoryRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;

@Service
public class RepairService {
    
    @Autowired
    private InMemoryRepository repository;
    
    public RepairOrder assignTechnician(Long repairOrderId, String technician) {
        RepairOrder repairOrder = repository.getRepairOrders().get(repairOrderId);
        if (repairOrder == null) {
            throw new IllegalArgumentException("维修单不存在");
        }
        
        if (!"REPORTED".equals(repairOrder.getStatus())) {
            throw new IllegalStateException("维修单状态不正确，当前状态：" + repairOrder.getStatus());
        }
        
        repairOrder.setStatus("ASSIGNED");
        repairOrder.setAssignedAt(LocalDateTime.now());
        repairOrder.setAssignedTechnician(technician);
        
        repository.getRepairOrders().put(repairOrder.getId(), repairOrder);
        
        return repairOrder;
    }
    
    public RepairOrder startRepair(Long repairOrderId) {
        RepairOrder repairOrder = repository.getRepairOrders().get(repairOrderId);
        if (repairOrder == null) {
            throw new IllegalArgumentException("维修单不存在");
        }
        
        if (!"ASSIGNED".equals(repairOrder.getStatus())) {
            throw new IllegalStateException("维修单状态不正确，当前状态：" + repairOrder.getStatus());
        }
        
        repairOrder.setStatus("IN_REPAIR");
        
        if (repairOrder.getMachineryId() != null) {
            Machinery machinery = repository.getMachineries().get(repairOrder.getMachineryId());
            if (machinery != null) {
                machinery.setStatus("IN_REPAIR");
                repository.getMachineries().put(machinery.getId(), machinery);
            }
        }
        
        repository.getRepairOrders().put(repairOrder.getId(), repairOrder);
        
        return repairOrder;
    }
    
    public RepairOrder completeRepair(Long repairOrderId, BigDecimal partsCost, BigDecimal laborCost, 
                                        List<String> partsReplaced, String notes, String rootCause) {
        RepairOrder repairOrder = repository.getRepairOrders().get(repairOrderId);
        if (repairOrder == null) {
            throw new IllegalArgumentException("维修单不存在");
        }
        
        if (!"IN_REPAIR".equals(repairOrder.getStatus())) {
            throw new IllegalStateException("维修单状态不正确，当前状态：" + repairOrder.getStatus());
        }
        
        BigDecimal totalCost = BigDecimal.ZERO;
        if (partsCost != null) totalCost = totalCost.add(partsCost);
        if (laborCost != null) totalCost = totalCost.add(laborCost);
        
        repairOrder.setStatus("COMPLETED");
        repairOrder.setRepairedAt(LocalDateTime.now());
        repairOrder.setPartsCost(partsCost);
        repairOrder.setLaborCost(laborCost);
        repairOrder.setTotalCost(totalCost);
        repairOrder.setPartsReplaced(partsReplaced);
        repairOrder.setRepairNotes(notes);
        repairOrder.setFailureRootCause(rootCause);
        
        if (repairOrder.getMachineryId() != null) {
            Machinery machinery = repository.getMachineries().get(repairOrder.getMachineryId());
            if (machinery != null) {
                machinery.setStatus("AVAILABLE");
                repository.getMachineries().put(machinery.getId(), machinery);
            }
        }
        
        if (repairOrder.getRelatedOrderId() != null) {
            Order order = repository.getOrders().get(repairOrder.getRelatedOrderId());
            if (order != null && "RE_DISPATCHED".equals(order.getStatus())) {
                order.setStatus("IN_OPERATION");
                repository.getOrders().put(order.getId(), order);
            }
        }
        
        repository.getRepairOrders().put(repairOrder.getId(), repairOrder);
        
        return repairOrder;
    }
    
    public RepairOrder getRepairOrderById(Long id) {
        return repository.getRepairOrders().get(id);
    }
    
    public List<RepairOrder> getAllRepairOrders() {
        return repository.getRepairOrders().values().stream()
            .sorted((r1, r2) -> r2.getReportedAt().compareTo(r1.getReportedAt()))
            .collect(Collectors.toList());
    }
    
    public List<RepairOrder> getOpenRepairOrders() {
        return repository.getRepairOrders().values().stream()
            .filter(r -> !"COMPLETED".equals(r.getStatus()))
            .sorted((r1, r2) -> r1.getReportedAt().compareTo(r2.getReportedAt()))
            .collect(Collectors.toList());
    }
}