package com.agricultural.machinery.model;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

public class RepairOrder {
    private Long id;
    private Long machineryId;
    private String machineryName;
    private Long relatedOrderId; 
    
    private String failureType; 
    private String failureDescription;
    private String failureLocation;
    
    private String status; 
    private LocalDateTime reportedAt;
    private LocalDateTime assignedAt;
    private LocalDateTime repairedAt;
    
    private String assignedTechnician;
    private List<String> partsReplaced;
    private BigDecimal partsCost;
    private BigDecimal laborCost;
    private BigDecimal totalCost;
    
    private String repairNotes;
    private String failureRootCause;
    
    public RepairOrder() {
        this.reportedAt = LocalDateTime.now();
        this.status = "REPORTED";
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public Long getMachineryId() { return machineryId; }
    public void setMachineryId(Long machineryId) { this.machineryId = machineryId; }
    public String getMachineryName() { return machineryName; }
    public void setMachineryName(String machineryName) { this.machineryName = machineryName; }
    public Long getRelatedOrderId() { return relatedOrderId; }
    public void setRelatedOrderId(Long relatedOrderId) { this.relatedOrderId = relatedOrderId; }
    public String getFailureType() { return failureType; }
    public void setFailureType(String failureType) { this.failureType = failureType; }
    public String getFailureDescription() { return failureDescription; }
    public void setFailureDescription(String failureDescription) { this.failureDescription = failureDescription; }
    public String getFailureLocation() { return failureLocation; }
    public void setFailureLocation(String failureLocation) { this.failureLocation = failureLocation; }
    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }
    public LocalDateTime getReportedAt() { return reportedAt; }
    public void setReportedAt(LocalDateTime reportedAt) { this.reportedAt = reportedAt; }
    public LocalDateTime getAssignedAt() { return assignedAt; }
    public void setAssignedAt(LocalDateTime assignedAt) { this.assignedAt = assignedAt; }
    public LocalDateTime getRepairedAt() { return repairedAt; }
    public void setRepairedAt(LocalDateTime repairedAt) { this.repairedAt = repairedAt; }
    public String getAssignedTechnician() { return assignedTechnician; }
    public void setAssignedTechnician(String assignedTechnician) { this.assignedTechnician = assignedTechnician; }
    public List<String> getPartsReplaced() { return partsReplaced; }
    public void setPartsReplaced(List<String> partsReplaced) { this.partsReplaced = partsReplaced; }
    public BigDecimal getPartsCost() { return partsCost; }
    public void setPartsCost(BigDecimal partsCost) { this.partsCost = partsCost; }
    public BigDecimal getLaborCost() { return laborCost; }
    public void setLaborCost(BigDecimal laborCost) { this.laborCost = laborCost; }
    public BigDecimal getTotalCost() { return totalCost; }
    public void setTotalCost(BigDecimal totalCost) { this.totalCost = totalCost; }
    public String getRepairNotes() { return repairNotes; }
    public void setRepairNotes(String repairNotes) { this.repairNotes = repairNotes; }
    public String getFailureRootCause() { return failureRootCause; }
    public void setFailureRootCause(String failureRootCause) { this.failureRootCause = failureRootCause; }
}