package com.agricultural.machinery.model;

import java.math.BigDecimal;
import java.time.LocalDateTime;

public class Order {
    private Long id;
    private Long farmerId;
    private String farmerName;
    private Long machineryId;
    private String machineryName;
    private Long driverId;
    private String driverName;
    
    private BigDecimal plotArea; 
    private String cropType; 
    private String operationType; 
    private LocalDateTime scheduledTime;
    private LocalDateTime startTime;
    private LocalDateTime endTime;
    
    private String status; 
    
    private BigDecimal operationHours; 
    private BigDecimal fuelUsed; 
    private BigDecimal baseCost; 
    private BigDecimal fuelCost; 
    private BigDecimal totalCost; 
    private BigDecimal subsidyAmount; 
    private BigDecimal actualCost; 
    
    private String subsidyStatus; 
    private Long subsidyId;
    private BigDecimal penaltyFee; 
    private String cancelReason;
    private LocalDateTime createdAt;
    
    public Order() {
        this.createdAt = LocalDateTime.now();
        this.status = "PENDING";
        this.subsidyStatus = "NOT_APPLIED";
        this.baseCost = BigDecimal.ZERO;
        this.fuelCost = BigDecimal.ZERO;
        this.totalCost = BigDecimal.ZERO;
        this.subsidyAmount = BigDecimal.ZERO;
        this.actualCost = BigDecimal.ZERO;
        this.penaltyFee = BigDecimal.ZERO;
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public Long getFarmerId() { return farmerId; }
    public void setFarmerId(Long farmerId) { this.farmerId = farmerId; }
    public String getFarmerName() { return farmerName; }
    public void setFarmerName(String farmerName) { this.farmerName = farmerName; }
    public Long getMachineryId() { return machineryId; }
    public void setMachineryId(Long machineryId) { this.machineryId = machineryId; }
    public String getMachineryName() { return machineryName; }
    public void setMachineryName(String machineryName) { this.machineryName = machineryName; }
    public Long getDriverId() { return driverId; }
    public void setDriverId(Long driverId) { this.driverId = driverId; }
    public String getDriverName() { return driverName; }
    public void setDriverName(String driverName) { this.driverName = driverName; }
    public BigDecimal getPlotArea() { return plotArea; }
    public void setPlotArea(BigDecimal plotArea) { this.plotArea = plotArea; }
    public String getCropType() { return cropType; }
    public void setCropType(String cropType) { this.cropType = cropType; }
    public String getOperationType() { return operationType; }
    public void setOperationType(String operationType) { this.operationType = operationType; }
    public LocalDateTime getScheduledTime() { return scheduledTime; }
    public void setScheduledTime(LocalDateTime scheduledTime) { this.scheduledTime = scheduledTime; }
    public LocalDateTime getStartTime() { return startTime; }
    public void setStartTime(LocalDateTime startTime) { this.startTime = startTime; }
    public LocalDateTime getEndTime() { return endTime; }
    public void setEndTime(LocalDateTime endTime) { this.endTime = endTime; }
    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }
    public BigDecimal getOperationHours() { return operationHours; }
    public void setOperationHours(BigDecimal operationHours) { this.operationHours = operationHours; }
    public BigDecimal getFuelUsed() { return fuelUsed; }
    public void setFuelUsed(BigDecimal fuelUsed) { this.fuelUsed = fuelUsed; }
    public BigDecimal getBaseCost() { return baseCost; }
    public void setBaseCost(BigDecimal baseCost) { this.baseCost = baseCost; }
    public BigDecimal getFuelCost() { return fuelCost; }
    public void setFuelCost(BigDecimal fuelCost) { this.fuelCost = fuelCost; }
    public BigDecimal getTotalCost() { return totalCost; }
    public void setTotalCost(BigDecimal totalCost) { this.totalCost = totalCost; }
    public BigDecimal getSubsidyAmount() { return subsidyAmount; }
    public void setSubsidyAmount(BigDecimal subsidyAmount) { this.subsidyAmount = subsidyAmount; }
    public BigDecimal getActualCost() { return actualCost; }
    public void setActualCost(BigDecimal actualCost) { this.actualCost = actualCost; }
    public String getSubsidyStatus() { return subsidyStatus; }
    public void setSubsidyStatus(String subsidyStatus) { this.subsidyStatus = subsidyStatus; }
    public Long getSubsidyId() { return subsidyId; }
    public void setSubsidyId(Long subsidyId) { this.subsidyId = subsidyId; }
    public BigDecimal getPenaltyFee() { return penaltyFee; }
    public void setPenaltyFee(BigDecimal penaltyFee) { this.penaltyFee = penaltyFee; }
    public String getCancelReason() { return cancelReason; }
    public void setCancelReason(String cancelReason) { this.cancelReason = cancelReason; }
    public LocalDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }
}