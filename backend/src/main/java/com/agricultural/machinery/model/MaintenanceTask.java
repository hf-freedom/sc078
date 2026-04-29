package com.agricultural.machinery.model;

import java.math.BigDecimal;
import java.time.LocalDateTime;

public class MaintenanceTask {
    private Long id;
    private Long machineryId;
    private String machineryName;
    
    private String type; 
    private String description;
    
    private BigDecimal currentHours; 
    private BigDecimal threshold; 
    
    private String status; 
    private LocalDateTime createdAt;
    private LocalDateTime scheduledTime;
    private LocalDateTime completedAt;
    private String technician;
    private BigDecimal cost;
    private String notes;
    
    public MaintenanceTask() {
        this.createdAt = LocalDateTime.now();
        this.status = "PENDING";
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public Long getMachineryId() { return machineryId; }
    public void setMachineryId(Long machineryId) { this.machineryId = machineryId; }
    public String getMachineryName() { return machineryName; }
    public void setMachineryName(String machineryName) { this.machineryName = machineryName; }
    public String getType() { return type; }
    public void setType(String type) { this.type = type; }
    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }
    public BigDecimal getCurrentHours() { return currentHours; }
    public void setCurrentHours(BigDecimal currentHours) { this.currentHours = currentHours; }
    public BigDecimal getThreshold() { return threshold; }
    public void setThreshold(BigDecimal threshold) { this.threshold = threshold; }
    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }
    public LocalDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }
    public LocalDateTime getScheduledTime() { return scheduledTime; }
    public void setScheduledTime(LocalDateTime scheduledTime) { this.scheduledTime = scheduledTime; }
    public LocalDateTime getCompletedAt() { return completedAt; }
    public void setCompletedAt(LocalDateTime completedAt) { this.completedAt = completedAt; }
    public String getTechnician() { return technician; }
    public void setTechnician(String technician) { this.technician = technician; }
    public BigDecimal getCost() { return cost; }
    public void setCost(BigDecimal cost) { this.cost = cost; }
    public String getNotes() { return notes; }
    public void setNotes(String notes) { this.notes = notes; }
}