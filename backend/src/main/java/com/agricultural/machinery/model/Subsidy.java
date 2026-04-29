package com.agricultural.machinery.model;

import java.math.BigDecimal;
import java.time.LocalDateTime;

public class Subsidy {
    private Long id;
    private Long orderId;
    private Long farmerId;
    private String farmerName;
    
    private String cropType;
    private BigDecimal plotArea;
    private BigDecimal operationArea;
    
    private String subsidyType; 
    private BigDecimal subsidyRate; 
    private BigDecimal maxSubsidyPerMu; 
    private BigDecimal totalAmount; 
    private BigDecimal approvedAmount; 
    
    private String status; 
    private String reviewComments;
    
    private LocalDateTime appliedAt;
    private LocalDateTime reviewedAt;
    private LocalDateTime disbursedAt;
    
    public Subsidy() {
        this.appliedAt = LocalDateTime.now();
        this.status = "PENDING";
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public Long getOrderId() { return orderId; }
    public void setOrderId(Long orderId) { this.orderId = orderId; }
    public Long getFarmerId() { return farmerId; }
    public void setFarmerId(Long farmerId) { this.farmerId = farmerId; }
    public String getFarmerName() { return farmerName; }
    public void setFarmerName(String farmerName) { this.farmerName = farmerName; }
    public String getCropType() { return cropType; }
    public void setCropType(String cropType) { this.cropType = cropType; }
    public BigDecimal getPlotArea() { return plotArea; }
    public void setPlotArea(BigDecimal plotArea) { this.plotArea = plotArea; }
    public BigDecimal getOperationArea() { return operationArea; }
    public void setOperationArea(BigDecimal operationArea) { this.operationArea = operationArea; }
    public String getSubsidyType() { return subsidyType; }
    public void setSubsidyType(String subsidyType) { this.subsidyType = subsidyType; }
    public BigDecimal getSubsidyRate() { return subsidyRate; }
    public void setSubsidyRate(BigDecimal subsidyRate) { this.subsidyRate = subsidyRate; }
    public BigDecimal getMaxSubsidyPerMu() { return maxSubsidyPerMu; }
    public void setMaxSubsidyPerMu(BigDecimal maxSubsidyPerMu) { this.maxSubsidyPerMu = maxSubsidyPerMu; }
    public BigDecimal getTotalAmount() { return totalAmount; }
    public void setTotalAmount(BigDecimal totalAmount) { this.totalAmount = totalAmount; }
    public BigDecimal getApprovedAmount() { return approvedAmount; }
    public void setApprovedAmount(BigDecimal approvedAmount) { this.approvedAmount = approvedAmount; }
    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }
    public String getReviewComments() { return reviewComments; }
    public void setReviewComments(String reviewComments) { this.reviewComments = reviewComments; }
    public LocalDateTime getAppliedAt() { return appliedAt; }
    public void setAppliedAt(LocalDateTime appliedAt) { this.appliedAt = appliedAt; }
    public LocalDateTime getReviewedAt() { return reviewedAt; }
    public void setReviewedAt(LocalDateTime reviewedAt) { this.reviewedAt = reviewedAt; }
    public LocalDateTime getDisbursedAt() { return disbursedAt; }
    public void setDisbursedAt(LocalDateTime disbursedAt) { this.disbursedAt = disbursedAt; }
}