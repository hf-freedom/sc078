package com.agricultural.machinery.model;

import java.math.BigDecimal;
import java.time.LocalDateTime;

public class Machinery {
    private Long id;
    private String name;
    private String type; 
    private BigDecimal capacity; 
    private String unit; 
    private String status; 
    private BigDecimal currentHours; 
    private BigDecimal currentMileage; 
    private BigDecimal fuelConsumption; 
    private BigDecimal maintenanceThreshold; 
    private LocalDateTime lastMaintenanceTime;
    private String location;
    
    public Machinery() {}
    
    public Machinery(Long id, String name, String type, BigDecimal capacity, String unit, 
                     String status, BigDecimal currentHours, BigDecimal currentMileage,
                     BigDecimal fuelConsumption, BigDecimal maintenanceThreshold) {
        this.id = id;
        this.name = name;
        this.type = type;
        this.capacity = capacity;
        this.unit = unit;
        this.status = status;
        this.currentHours = currentHours;
        this.currentMileage = currentMileage;
        this.fuelConsumption = fuelConsumption;
        this.maintenanceThreshold = maintenanceThreshold;
        this.lastMaintenanceTime = LocalDateTime.now();
        this.location = "总部停车场";
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public String getName() { return name; }
    public void setName(String name) { this.name = name; }
    public String getType() { return type; }
    public void setType(String type) { this.type = type; }
    public BigDecimal getCapacity() { return capacity; }
    public void setCapacity(BigDecimal capacity) { this.capacity = capacity; }
    public String getUnit() { return unit; }
    public void setUnit(String unit) { this.unit = unit; }
    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }
    public BigDecimal getCurrentHours() { return currentHours; }
    public void setCurrentHours(BigDecimal currentHours) { this.currentHours = currentHours; }
    public BigDecimal getCurrentMileage() { return currentMileage; }
    public void setCurrentMileage(BigDecimal currentMileage) { this.currentMileage = currentMileage; }
    public BigDecimal getFuelConsumption() { return fuelConsumption; }
    public void setFuelConsumption(BigDecimal fuelConsumption) { this.fuelConsumption = fuelConsumption; }
    public BigDecimal getMaintenanceThreshold() { return maintenanceThreshold; }
    public void setMaintenanceThreshold(BigDecimal maintenanceThreshold) { this.maintenanceThreshold = maintenanceThreshold; }
    public LocalDateTime getLastMaintenanceTime() { return lastMaintenanceTime; }
    public void setLastMaintenanceTime(LocalDateTime lastMaintenanceTime) { this.lastMaintenanceTime = lastMaintenanceTime; }
    public String getLocation() { return location; }
    public void setLocation(String location) { this.location = location; }
}