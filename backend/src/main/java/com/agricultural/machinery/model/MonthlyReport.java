package com.agricultural.machinery.model;

import java.math.BigDecimal;
import java.time.YearMonth;
import java.util.List;
import java.util.Map;

public class MonthlyReport {
    private Long id;
    private YearMonth reportMonth;
    
    private RevenueSummary revenueSummary;
    private FuelSummary fuelSummary;
    private SubsidySummary subsidySummary;
    private MachineryUsageReport machineryUsage;
    private List<OrderSummary> topOrders;
    
    public static class RevenueSummary {
        private int totalOrders;
        private int completedOrders;
        private BigDecimal totalRevenue;
        private BigDecimal avgOrderValue;
        private Map<String, Integer> ordersByType;
        
        public int getTotalOrders() { return totalOrders; }
        public void setTotalOrders(int totalOrders) { this.totalOrders = totalOrders; }
        public int getCompletedOrders() { return completedOrders; }
        public void setCompletedOrders(int completedOrders) { this.completedOrders = completedOrders; }
        public BigDecimal getTotalRevenue() { return totalRevenue; }
        public void setTotalRevenue(BigDecimal totalRevenue) { this.totalRevenue = totalRevenue; }
        public BigDecimal getAvgOrderValue() { return avgOrderValue; }
        public void setAvgOrderValue(BigDecimal avgOrderValue) { this.avgOrderValue = avgOrderValue; }
        public Map<String, Integer> getOrdersByType() { return ordersByType; }
        public void setOrdersByType(Map<String, Integer> ordersByType) { this.ordersByType = ordersByType; }
    }
    
    public static class FuelSummary {
        private BigDecimal totalFuelUsed;
        private BigDecimal totalFuelCost;
        private BigDecimal avgFuelPerHour;
        private Map<Long, BigDecimal> fuelByMachinery;
        
        public BigDecimal getTotalFuelUsed() { return totalFuelUsed; }
        public void setTotalFuelUsed(BigDecimal totalFuelUsed) { this.totalFuelUsed = totalFuelUsed; }
        public BigDecimal getTotalFuelCost() { return totalFuelCost; }
        public void setTotalFuelCost(BigDecimal totalFuelCost) { this.totalFuelCost = totalFuelCost; }
        public BigDecimal getAvgFuelPerHour() { return avgFuelPerHour; }
        public void setAvgFuelPerHour(BigDecimal avgFuelPerHour) { this.avgFuelPerHour = avgFuelPerHour; }
        public Map<Long, BigDecimal> getFuelByMachinery() { return fuelByMachinery; }
        public void setFuelByMachinery(Map<Long, BigDecimal> fuelByMachinery) { this.fuelByMachinery = fuelByMachinery; }
    }
    
    public static class SubsidySummary {
        private int totalApplications;
        private int approvedApplications;
        private BigDecimal totalSubsidyAmount;
        private BigDecimal avgSubsidyPerOrder;
        private Map<String, BigDecimal> subsidyByType;
        
        public int getTotalApplications() { return totalApplications; }
        public void setTotalApplications(int totalApplications) { this.totalApplications = totalApplications; }
        public int getApprovedApplications() { return approvedApplications; }
        public void setApprovedApplications(int approvedApplications) { this.approvedApplications = approvedApplications; }
        public BigDecimal getTotalSubsidyAmount() { return totalSubsidyAmount; }
        public void setTotalSubsidyAmount(BigDecimal totalSubsidyAmount) { this.totalSubsidyAmount = totalSubsidyAmount; }
        public BigDecimal getAvgSubsidyPerOrder() { return avgSubsidyPerOrder; }
        public void setAvgSubsidyPerOrder(BigDecimal avgSubsidyPerOrder) { this.avgSubsidyPerOrder = avgSubsidyPerOrder; }
        public Map<String, BigDecimal> getSubsidyByType() { return subsidyByType; }
        public void setSubsidyByType(Map<String, BigDecimal> subsidyByType) { this.subsidyByType = subsidyByType; }
    }
    
    public static class MachineryUsageReport {
        private List<MachineryUsageItem> machineryItems;
        
        public List<MachineryUsageItem> getMachineryItems() { return machineryItems; }
        public void setMachineryItems(List<MachineryUsageItem> machineryItems) { this.machineryItems = machineryItems; }
    }
    
    public static class MachineryUsageItem {
        private Long machineryId;
        private String machineryName;
        private String machineryType;
        private int operationCount;
        private BigDecimal totalHours;
        private BigDecimal totalArea;
        private BigDecimal totalRevenue;
        private BigDecimal totalFuelUsed;
        
        public Long getMachineryId() { return machineryId; }
        public void setMachineryId(Long machineryId) { this.machineryId = machineryId; }
        public String getMachineryName() { return machineryName; }
        public void setMachineryName(String machineryName) { this.machineryName = machineryName; }
        public String getMachineryType() { return machineryType; }
        public void setMachineryType(String machineryType) { this.machineryType = machineryType; }
        public int getOperationCount() { return operationCount; }
        public void setOperationCount(int operationCount) { this.operationCount = operationCount; }
        public BigDecimal getTotalHours() { return totalHours; }
        public void setTotalHours(BigDecimal totalHours) { this.totalHours = totalHours; }
        public BigDecimal getTotalArea() { return totalArea; }
        public void setTotalArea(BigDecimal totalArea) { this.totalArea = totalArea; }
        public BigDecimal getTotalRevenue() { return totalRevenue; }
        public void setTotalRevenue(BigDecimal totalRevenue) { this.totalRevenue = totalRevenue; }
        public BigDecimal getTotalFuelUsed() { return totalFuelUsed; }
        public void setTotalFuelUsed(BigDecimal totalFuelUsed) { this.totalFuelUsed = totalFuelUsed; }
    }
    
    public static class OrderSummary {
        private Long orderId;
        private String farmerName;
        private String machineryName;
        private BigDecimal area;
        private BigDecimal totalCost;
        private String status;
        
        public Long getOrderId() { return orderId; }
        public void setOrderId(Long orderId) { this.orderId = orderId; }
        public String getFarmerName() { return farmerName; }
        public void setFarmerName(String farmerName) { this.farmerName = farmerName; }
        public String getMachineryName() { return machineryName; }
        public void setMachineryName(String machineryName) { this.machineryName = machineryName; }
        public BigDecimal getArea() { return area; }
        public void setArea(BigDecimal area) { this.area = area; }
        public BigDecimal getTotalCost() { return totalCost; }
        public void setTotalCost(BigDecimal totalCost) { this.totalCost = totalCost; }
        public String getStatus() { return status; }
        public void setStatus(String status) { this.status = status; }
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public YearMonth getReportMonth() { return reportMonth; }
    public void setReportMonth(YearMonth reportMonth) { this.reportMonth = reportMonth; }
    public RevenueSummary getRevenueSummary() { return revenueSummary; }
    public void setRevenueSummary(RevenueSummary revenueSummary) { this.revenueSummary = revenueSummary; }
    public FuelSummary getFuelSummary() { return fuelSummary; }
    public void setFuelSummary(FuelSummary fuelSummary) { this.fuelSummary = fuelSummary; }
    public SubsidySummary getSubsidySummary() { return subsidySummary; }
    public void setSubsidySummary(SubsidySummary subsidySummary) { this.subsidySummary = subsidySummary; }
    public MachineryUsageReport getMachineryUsage() { return machineryUsage; }
    public void setMachineryUsage(MachineryUsageReport machineryUsage) { this.machineryUsage = machineryUsage; }
    public List<OrderSummary> getTopOrders() { return topOrders; }
    public void setTopOrders(List<OrderSummary> topOrders) { this.topOrders = topOrders; }
}